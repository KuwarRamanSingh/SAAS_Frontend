import React, { useState, useRef, useEffect } from 'react';
import { useReactToPrint } from 'react-to-print';
import { ToWords } from 'to-words';
import { FaSave, FaPrint, FaLock, FaHistory, FaBox } from 'react-icons/fa';
import { useLocation, Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

import InvoiceForm from '../components/InvoiceForm';
import InvoicePreview from '../components/InvoicePreview';
import { createInvoice, getNextInvoiceNumber } from '../services/api';
import { formatDateForInput } from '../utils/formatters';

// ==========================================
// SAAS IMPORTS: Global Brain & Config Dictionary
// ==========================================
import { useAuth } from '../context/AuthContext';
import { getIndustryConfig } from '../config/industryConfig';

const InvoiceGenerator = () => {
  const componentRef = useRef();
  const location = useLocation();

  // SAAS LOGIC: Get the business details and fetch the config rules
  const { business } = useAuth();
  const config = getIndustryConfig(business?.industry || 'Default');

  const toWords = new ToWords({
    localeCode: 'en-IN',
    converterOptions: { currency: true, ignoreDecimal: false, ignoreZeroCurrency: false }
  });

  const defaultState = {
    invoiceNumber: '', 
    date: formatDateForInput(new Date()),
    taxType: 'Local',
    customerDetails: { name: '', address: '', gstin: '', stateCode: '' },
    transportDetails: { vehicleNumber: '', dispatchedThrough: 'Truck' },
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

  // Initialize Data
  useEffect(() => {
    const initializeData = async () => {
      if (location.state?.invoiceData) {
        setInvoiceData(location.state.invoiceData);
        setIsViewMode(true);
      } else {
        await resetFormForNewInvoice();
        setIsViewMode(false);
      }
    };
    initializeData();
  }, [location.state]);

  const resetFormForNewInvoice = async () => {
    try {
      const data = await getNextInvoiceNumber();
      setInvoiceData({
        ...defaultState,
        invoiceNumber: data.nextInvoiceNumber,
      });
    } catch (error) {
      console.error("Failed to fetch next invoice number");
    }
  };

  // Tax and Total Calculation Logic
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
    else 
      setAmountInWords('Zero Rupees'); 
    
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

    // SAAS Dynamic Validation Check (Uses dynamic name instead of hardcoded 'Customer')
    if (!invoiceData.customerDetails.name.trim()) {
        alert(`Please enter the ${config.labels.customerName} before saving.`);
        return false;
    }
    const validItems = invoiceData.items.filter(item => Number(item.qty) > 0 && Number(item.price) > 0);
    if (validItems.length === 0) {
        alert("Please add at least one item with valid Quantity and Price.");
        return false;
    }

    setLoading(true);
    try {
        const payload = { 
            ...invoiceData, 
            taxDetails: { totalAmount, ...taxStats }, 
            amountInWords 
        };
        await createInvoice(payload); 
        
        if (!isSilent) { 
            setSaveStatus('success'); 
            setTimeout(() => {
                setSaveStatus(null);
                resetFormForNewInvoice(); 
            }, 2000); 
        }
        return true;
    } catch (error) { 
        setSaveStatus('error'); 
        return false; 
    } finally { 
        setLoading(false); 
    }
  };

  const triggerPrintDialog = useReactToPrint({ 
    contentRef: componentRef, 
    documentTitle: `${config.labels.documentTitle}-${invoiceData.invoiceNumber}`, // Dynamic Title for PDF file
    onAfterPrint: () => {
      if (!location.state?.invoiceData) {
        resetFormForNewInvoice();
      }
    }
  });

  const handleFinalPrint = async () => {
    if (loading || isPrinting) return;
    setIsPrinting(true);
    if (isViewMode) { triggerPrintDialog(); setIsPrinting(false); return; }
    
    const isSaved = await handleSaveInvoice(true);
    if (isSaved) { 
      triggerPrintDialog(); 
    } else { 
      alert("Error: Could not Save Invoice."); 
    }
    setIsPrinting(false);
  };

  return (
    <div className="bg-gray-50 pb-2 h-full flex flex-col">
      
      {/* --- Action Header --- */}
      <div className="flex flex-wrap items-center justify-between bg-white p-2 md:px-4 md:py-2 rounded-lg border shadow-sm mb-3">
        {/* SAAS DYNAMIC TITLE */}
        <h2 className="text-xl font-bold text-gray-800">{config.labels.documentTitle} Generator</h2>
        <div className="flex gap-2">
            <Link to="/invoices/products">
                <Button variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-100">
                    <FaBox className="mr-2 text-primary" /> Manage Products
                </Button>
            </Link>
            <Link to="/invoices/history">
                <Button variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-100">
                    <FaHistory className="mr-2 text-primary" /> View Saved History
                </Button>
            </Link>
        </div>
      </div>

      {/* Notifications */}
      {saveStatus === 'success' && <Alert className="mb-2 bg-green-50 border-green-200 text-green-800"><AlertTitle>Success</AlertTitle><AlertDescription>{config.labels.documentTitle} Saved to DB! Generating new form...</AlertDescription></Alert>}
      {saveStatus === 'error' && <Alert variant="destructive" className="mb-2"><AlertTitle>Error</AlertTitle><AlertDescription>Failed to process data</AlertDescription></Alert>}
      {isViewMode && <Alert className="mb-2 bg-blue-50 border-blue-200 text-blue-800 flex items-center justify-center py-2"><FaLock className="mr-2" /><AlertDescription className="font-bold">View Only Mode</AlertDescription></Alert>}

      {/* Split View Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1">
        
        {/* Left Side: Input Form */}
        <div className="lg:col-span-5 flex flex-col">
          {/* SAAS: Passing the config dict to the child form component */}
          <InvoiceForm 
            data={invoiceData} 
            config={config} 
            onChange={handleInputChange}
            onTaxTypeChange={handleTaxTypeChange}
            onAddItem={addNewItem}
            onDeleteItem={deleteItem}
            onItemChange={handleItemChange}
            isReadOnly={isViewMode}
          />
          <div className="mt-2 flex flex-col sm:flex-row gap-2 justify-end">
            {!isViewMode && (
              <Button 
                size="sm" 
                onClick={() => handleSaveInvoice(false)} 
                disabled={loading || isPrinting || saveStatus === 'success'} 
                className="w-full sm:w-auto"
              >
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FaSave className="mr-2" />} Save DB
              </Button>
            )}
            <Button size="sm" onClick={handleFinalPrint} disabled={loading || isPrinting} className="w-full sm:w-auto bg-gray-900 hover:bg-gray-800 text-white">
              {isPrinting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FaPrint className="mr-2" />} Print / PDF
            </Button>
          </div>
        </div>

        {/* Right Side: PDF Preview Container */}
        <div className="lg:col-span-7">
          <div className="border shadow-lg bg-gray-300 rounded-lg overflow-auto w-full h-[calc(100vh-118px)]">
            <div className="min-w-max p-2">
              <div ref={componentRef} className="mx-auto w-fit shadow-2xl bg-white">
                {/* SAAS: Passing the config dict to the print preview */}
                <InvoicePreview 
                  data={{ ...invoiceData, taxDetails: { totalAmount, ...taxStats }, amountInWords }} 
                  config={config} 
                />
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default InvoiceGenerator;