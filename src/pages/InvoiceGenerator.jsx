import React, { useState, useRef, useEffect } from 'react';
import { useReactToPrint } from 'react-to-print';
import { ToWords } from 'to-words';
import { FaSave, FaPrint, FaLock } from 'react-icons/fa';
import { useLocation } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

import InvoiceForm from '../components/InvoiceForm';
import InvoicePreview from '../components/InvoicePreview';
import { createInvoice, getNextInvoiceNumber } from '../services/api';
import { formatDateForInput } from '../utils/formatters';

const InvoiceGenerator = () => {
  const componentRef = useRef();
  const location = useLocation();

  const toWords = new ToWords({
    localeCode: 'en-IN',
    converterOptions: { currency: true, ignoreDecimal: false, ignoreZeroCurrency: false }
  });

  const defaultState = {
    invoiceNumber: '', 
    date: formatDateForInput(new Date()),
    taxType: 'Local',
    customerDetails: { name: '', address: '', gstin: '', stateCode: '' },
    transportDetails: { vehicleNumber: '' },
    items: [{ desc: '', hsn: '', qty: 0, price: 0, gstRate: 0, amount: 0 }]
  };

  const [invoiceData, setInvoiceData] = useState(defaultState);
  const [totalAmount, setTotalAmount] = useState(0);
  const [taxStats, setTaxStats] = useState({ taxableAmount: 0, cgst: 0, sgst: 0, igst: 0 });
  
  const [amountInWords, setAmountInWords] = useState('Zero Rupees');
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);

  // Initialize
  useEffect(() => {
    const initializeData = async () => {
      if (location.state?.invoiceData) {
        setInvoiceData(location.state.invoiceData);
        setIsViewMode(true);
      } else {
        try {
          const data = await getNextInvoiceNumber();
          setInvoiceData(prev => ({ ...prev, invoiceNumber: data.nextInvoiceNumber }));
        } catch (error) { console.error("Failed to fetch invoice number"); }
        setIsViewMode(false);
      }
    };
    initializeData();
  }, [location.state]);

  // --- CALCULATION LOGIC ---
  useEffect(() => {
    let taxableTotal = 0;
    let totalTaxCalc = 0;

    invoiceData.items.forEach(item => {
        const rowVal = Number(item.qty) * Number(item.price);
        taxableTotal += rowVal;
        const itemTax = rowVal * (Number(item.gstRate) / 100);
        totalTaxCalc += itemTax;
    });

    let cgst = 0, sgst = 0, igst = 0;
    if (invoiceData.taxType === 'Local') {
        cgst = totalTaxCalc / 2;
        sgst = totalTaxCalc / 2;
    } else {
        igst = totalTaxCalc;
    }

    const grandTotal = taxableTotal + totalTaxCalc;

    setTaxStats({ taxableAmount: taxableTotal, cgst, sgst, igst });
    const finalTotal = Number(grandTotal.toFixed(2));
    setTotalAmount(finalTotal);

    if (finalTotal > 0) 
      setAmountInWords(toWords.convert(finalTotal));
    
  }, [invoiceData.items, invoiceData.taxType]);

  const handleInputChange = (e) => {
    if (isViewMode) return;
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setInvoiceData(prev => ({ ...prev, [parent]: { ...prev[parent], [child]: value } }));
    } else {
      setInvoiceData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleTaxTypeChange = (value) => {
      if(!isViewMode) setInvoiceData(prev => ({ ...prev, taxType: value }));
  }

  const handleItemChange = (index, field, value) => {
    if (isViewMode) return;
    const newItems = [...invoiceData.items];
    newItems[index][field] = value;
    const qty = Number(newItems[index].qty) || 0;
    const price = Number(newItems[index].price) || 0;
    newItems[index].amount = qty * price;
    setInvoiceData({ ...invoiceData, items: newItems });
  };

  const addNewItem = () => {
    if (isViewMode) return;
    setInvoiceData({ ...invoiceData, items: [...invoiceData.items, { desc: '', hsn: '', qty: 0, price: 0, gstRate: 0, amount: 0 }] });
  };

  const deleteItem = (index) => {
    if (isViewMode) return;
    setInvoiceData({ ...invoiceData, items: invoiceData.items.filter((_, i) => i !== index) });
  };

  const handleSaveInvoice = async (isSilent = false) => {
    if (isViewMode) return true;
    setLoading(true);
    try {
      const payload = { 
          ...invoiceData, 
          taxDetails: { 
              totalAmount, 
              ...taxStats 
          }, 
          amountInWords 
      };
      await createInvoice(payload); 
      if (!isSilent) { setSaveStatus('success'); setTimeout(() => setSaveStatus(null), 3000); }
      return true;
    } catch (error) { setSaveStatus('error'); return false; } finally { setLoading(false); }
  };

  const triggerPrintDialog = useReactToPrint({ contentRef: componentRef, documentTitle: `Invoice-${invoiceData.invoiceNumber}` });

  const handleFinalPrint = async () => {
    if (loading || isPrinting) return;
    setIsPrinting(true);
    if (isViewMode) { triggerPrintDialog(); setIsPrinting(false); return; }
    const isSaved = await handleSaveInvoice(true);
    if (isSaved) { triggerPrintDialog(); } else { alert("Error: Could not Save Invoice."); }
    setIsPrinting(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 md:px-8">
      {saveStatus === 'success' && <Alert className="mb-4 bg-green-50 border-green-200 text-green-800"><AlertTitle>Success</AlertTitle><AlertDescription>Invoice Saved to DB!</AlertDescription></Alert>}
      {saveStatus === 'error' && <Alert variant="destructive" className="mb-4"><AlertTitle>Error</AlertTitle><AlertDescription>Failed to process invoice</AlertDescription></Alert>}
      {isViewMode && <Alert className="mb-4 bg-blue-50 border-blue-200 text-blue-800 flex items-center justify-center"><FaLock className="mr-2" /><AlertDescription className="font-bold">View Only Mode</AlertDescription></Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 flex flex-col order-1 lg:order-1">
          <InvoiceForm 
            data={invoiceData} 
            onChange={handleInputChange}
            onTaxTypeChange={handleTaxTypeChange}
            onAddItem={addNewItem}
            onDeleteItem={deleteItem}
            onItemChange={handleItemChange}
            isReadOnly={isViewMode}
          />
          <div className="mt-auto pt-4 flex flex-col sm:flex-row gap-3 justify-end">
            {!isViewMode && <Button onClick={() => handleSaveInvoice(false)} disabled={loading || isPrinting} className="w-full sm:w-auto bg-green-600 hover:bg-green-700">{loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FaSave className="mr-2" />} Save DB</Button>}
            <Button onClick={handleFinalPrint} disabled={loading || isPrinting} className="w-full sm:w-auto bg-gray-900 hover:bg-gray-800">{isPrinting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FaPrint className="mr-2" />} Print / PDF</Button>
          </div>
        </div>

        <div className="lg:col-span-7 order-2 lg:order-2">
          
          {/* PROFESSIONAL PDF-VIEWER LIKE CONTAINER , CAN CHANGE HEIGHT OF PREVIEW IF NEEDED*/}
          <div className="border shadow-lg bg-gray-300 rounded-lg overflow-auto w-full h-[calc(100vh)]">
            
            {/* Below calss will ensure that container does not cut left part */}
            <div className="min-w-max p-4 md:p-8">
              
              {/* mx-auto will ensure PDF will be always in center */}
              <div ref={componentRef} className="mx-auto w-fit shadow-2xl bg-white">
                <InvoicePreview data={{ ...invoiceData, taxDetails: { totalAmount, ...taxStats }, amountInWords }} />
              </div>
              
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceGenerator;