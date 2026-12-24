import React from 'react';
import { useAuth } from '../context/AuthContext';

// SAAS: Added 'config' in props and pulling dynamic business details from AuthContext
const InvoicePreview = ({ data, config }) => {
  const { business } = useAuth();
  const { 
    invoiceNumber = '', 
    date = '', 
    customerDetails = {}, 
    transportDetails = {}, 
    items = [], 
    taxDetails = {}, 
    amountInWords = '' 
  } = data || {};

  // Dynamic Business Info with clean fallbacks
  const companyName = business?.businessName || business?.name || 'YOUR BUSINESS NAME';
  const companyAddress = business?.address || 'Enter Business Address in Profile Settings';
  const companyPhone = business?.phone || '0000000000';
  const companyGstin = business?.gstin || 'URP (Unregistered)';
  const bankDetails = business?.bankDetails || {
    bankName: 'Not Provided',
    ifscCode: '-',
    accountNumber: '-'
  };

  return (
    <div className="invoice-wrapper">
      <div className="a4-sheet">
        
        {/* Header */}
        <div className="flex items-center border-b border-black px-4 py-2 text-xs font-bold">
             <div className="flex-1">GSTIN : {companyGstin}</div>
             <div className="text-center w-auto">
                 {/* SAAS: Dynamic Title (TAX INVOICE vs MEDICAL BILL) */}
                 <span className="border-2 border-black px-3 py-1 rounded bg-transparent font-bold uppercase whitespace-nowrap">
                     {config?.labels?.documentTitle || 'TAX INVOICE'}
                 </span>
             </div>
             <div className="flex-1 text-right">Mob.- {companyPhone}</div>
        </div>
        <div className="text-center border-b border-black py-3">
          <h1 className="font-black text-4xl uppercase tracking-wider" style={{ fontFamily: 'Times New Roman, serif' }}>
            {companyName}
          </h1>
          <p className="m-0 text-sm font-semibold">Address:- {companyAddress}</p>
        </div>
        
        {/* Metadata */}
        <div className="flex border-b border-black">
          <div className="w-1/2 border-r border-black px-2 py-1"><strong>Invoice No.: </strong><span className="text-red-600 font-bold">{invoiceNumber}</span></div>
          <div className="w-1/2 px-2 py-1 text-left"><strong>Date: </strong>{date ? new Date(date).toLocaleDateString('en-GB') : ''}</div>
        </div>
        
        {/* Customer Details */}
        <div className="flex border-b border-black">
          <div className="w-1/2 border-r border-black p-2 text-sm flex flex-col justify-center">
            <div className="mb-1 font-bold">{customerDetails.name || ''}</div>
            <div className="mb-1">{customerDetails.address || ''}</div>
            <div><strong>State Code:</strong> {customerDetails.stateCode || ''}</div>
          </div>
          <div className="w-1/2 text-sm flex flex-col">
            {config?.features?.showVehicleDetails && (
                <>
                    <div className="flex border-b border-black"><div className="w-[35%] border-r border-black p-1 pl-2 font-bold bg-yellow-50/50">Despatched</div><div className="w-[65%] p-1 pl-2">{transportDetails.dispatchedThrough || 'Truck'}</div></div>
                    <div className="flex border-b border-black"><div className="w-[35%] border-r border-black p-1 pl-2 font-bold bg-yellow-50/50">Vehicle No.</div><div className="w-[65%] p-1 pl-2">{transportDetails.vehicleNumber || ''}</div></div>
                </>
            )}
            <div className="flex flex-grow"><div className="w-[35%] border-r border-black p-1 pl-2 font-bold bg-yellow-50/50">Party's GSTIN</div><div className="w-[65%] p-1 pl-2">{customerDetails.gstin || ''}</div></div>
          </div>
        </div>

        {/* --- ITEMS TABLE --- */}
        <div className="flex-grow flex flex-col">
            <table className="w-full border-collapse text-sm table-fixed">
            <thead>
                <tr className="border-b-2 border-black bg-[#e0e0d1]">
                  <th className="border-r border-b border-black p-1 text-center w-[5%]">Sr.</th>
                  <th className="border-r border-b border-black p-1 text-left w-[35%]">Description</th> 
                  <th className="border-r border-b border-black p-1 text-center w-[12%]">HSN</th>
                  <th className="border-r border-b border-black p-1 text-center w-[8%]">GST%</th>
                  <th className="border-r border-b border-black p-1 text-center w-[10%]">Qty</th>
                  <th className="border-r border-b border-black p-1 text-center w-[15%]">Price</th>
                  <th className="border-b border-black p-1 text-right w-[15%]">Amount</th>
                </tr>
            </thead>
            <tbody>
                {items.map((item, index) => {
                  const unitPrice = Number(item.price) || 0;
                  const qty = Number(item.qty) || 0;
                  const rowAmount = unitPrice * qty; 

                  return (
                    <tr key={index} className="border-b border-black align-top"> 
                        <td className="border-r border-black p-1 text-center">{index + 1}</td>
                        <td className="border-r border-black p-1 break-words whitespace-normal text-left">{item.desc}</td>
                        <td className="border-r border-black p-1 text-center">{item.hsn}</td>
                        <td className="border-r border-black p-1 text-center">{item.gstRate}%</td>
                        <td className="border-r border-black p-1 text-center">{qty}</td>
                        <td className="border-r border-black p-1 text-center">{unitPrice}</td>
                        <td className="p-1 text-right">{rowAmount.toFixed(2)}</td>
                    </tr>
                  );
                })}
            </tbody>
            </table>
        </div>

        {/* --- FOOTER --- */}
        <div className="border-t border-black mt-auto">
           <div className="flex justify-between border-b border-black">
             <div className="p-2 border-r border-black flex-grow text-sm">
                <strong>Rs. (In Words):</strong> {amountInWords}
             </div>
             
             {/* Calculations Box */}
             <div className="w-[250px] text-sm">
                <div className="flex justify-between border-b border-black p-1 bg-yellow-50/50">
                    <span className="font-bold">Sub Total:</span>
                    <span>{taxDetails?.taxableAmount ? taxDetails.taxableAmount.toFixed(2) : "0.00"}</span>
                </div>
                <div className="flex justify-between border-b border-black p-1">
                    <span>CGST:</span>
                    <span>{taxDetails?.cgst > 0 ? taxDetails.cgst.toFixed(2) : "-"}</span>
                </div>
                <div className="flex justify-between border-b border-black p-1">
                    <span>SGST:</span>
                    <span>{taxDetails?.sgst > 0 ? taxDetails.sgst.toFixed(2) : "-"}</span>
                </div>
                <div className="flex justify-between border-b border-black p-1">
                    <span>IGST:</span>
                    <span>{taxDetails?.igst > 0 ? taxDetails.igst.toFixed(2) : "-"}</span>
                </div>
                <div className="flex justify-between p-2 bg-[#e0e0d1]">
                    <strong className="text-lg">Grand Total:</strong>
                    <strong className="text-lg">{taxDetails?.totalAmount?.toFixed(2)}</strong>
                </div>
             </div>
           </div>
           
           <div className="flex justify-between p-3 items-end">
              <div className="text-xs">
                <p className="m-0 text-[15px] font-semibold">Bank Details:</p>
                <p className="m-0"><span className="font-semibold">Bank Name:</span> <span className="font-semibold text-blue-800">{bankDetails.bankName}</span></p>
                <p className="m-0"><span className="font-semibold">IFSC Code:</span> <span className="font-semibold text-blue-800">{bankDetails.ifscCode}</span></p>
                <p className="m-0"><span className="font-semibold">A/c No:</span> <span className="font-semibold text-blue-800">{bankDetails.accountNumber}</span></p>
              </div>
              <div className="text-center">
                <p className="mb-4 font-bold uppercase">For: {companyName}</p>
                <p className="m-0 text-xs">(Auth. Signature)</p>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};
export default InvoicePreview;