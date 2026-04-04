import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FaTrash, FaPlus } from 'react-icons/fa';
import { getAllProducts } from '../services/api';

import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// SAAS: Added 'config' in props
const InvoiceForm = ({ data, config, onChange, onTaxTypeChange, onAddItem, onDeleteItem, onItemChange, isReadOnly }) => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProds = async () => {
      try { const res = await getAllProducts(); setProducts(res); }
      catch (error) { console.error("Failed to load products"); }
    };
    if (!isReadOnly) fetchProds();
  }, [isReadOnly]);

  const handleProductSelect = (index, productName) => {
    const selectedProduct = products.find(p => p.name === productName);
    onItemChange(index, 'desc', productName);
    if (selectedProduct) {
      onItemChange(index, 'hsn', selectedProduct.hsn);
      onItemChange(index, 'gstRate', selectedProduct.rate);
      onItemChange(index, 'price', selectedProduct.price || 0);
    }
  };

  return (
    <Card className={`mb-2 shadow-sm border ${isReadOnly ? 'bg-gray-100' : 'bg-white'}`}>
      {/* SAAS: Header Color dynamic bg-primary */}
      <CardHeader className={`${isReadOnly ? "bg-gray-500" : "bg-primary"} text-white rounded-t-lg py-2 px-4`}>
        <CardTitle className="text-md font-semibold">{isReadOnly ? "Document Details (Locked)" : "Document Details"}</CardTitle>
      </CardHeader>

      <CardContent className="p-3 space-y-3">

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label className="text-sm">Invoice No</Label><Input value={data.invoiceNumber || ''} readOnly className="h-8 bg-gray-200 font-bold text-sm" /></div>
          <div className="space-y-1"><Label className="text-sm">Date</Label><Input type="date" name="date" value={data.date || ''} onChange={onChange} readOnly={isReadOnly} disabled={isReadOnly} className={cn("h-8 text-sm", isReadOnly ? "bg-gray-100" : "bg-white")} /></div>
        </div>

        <div className="bg-red-50 p-2 rounded border border-yellow-200">
          <Label className="mb-1 block text-sm font-bold text-red-800">Tax Type</Label>
          <Select disabled={isReadOnly} value={data.taxType || 'Local'} onValueChange={(val) => onTaxTypeChange && onTaxTypeChange(val)}>
            <SelectTrigger className="w-full h-8 bg-white text-sm"><SelectValue placeholder="Select Tax Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Local">Local (CGST + SGST)</SelectItem>
              <SelectItem value="Interstate">Interstate (IGST)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Separator />

        {/* SAAS: Dynamic Customer Name & Address Labels */}
        <div>
          <h5 className="text-sm font-bold text-gray-500 mb-1 uppercase">{config?.labels?.customerName || 'Customer'} Details</h5>
          <div className="grid grid-cols-2 gap-3 mb-2">
            <div className="space-y-1"><Label className="text-sm">{config?.labels?.customerName || 'Name'}</Label><Input className="h-8 text-sm" name="customerDetails.name" value={data.customerDetails.name || ''} onChange={onChange} readOnly={isReadOnly} disabled={isReadOnly} /></div>
            <div className="space-y-1"><Label className="text-sm">GSTIN (Optional)</Label><Input className="h-8 text-sm" name="customerDetails.gstin" value={data.customerDetails.gstin || ''} onChange={onChange} readOnly={isReadOnly} disabled={isReadOnly} /></div>
          </div>
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-8 space-y-1"><Label className="text-sm">{config?.labels?.customerAddress || 'Address'}</Label><Input className="h-8 text-sm" name="customerDetails.address" value={data.customerDetails.address || ''} onChange={onChange} readOnly={isReadOnly} disabled={isReadOnly} /></div>
            <div className="col-span-4 space-y-1"><Label className="text-sm">State Code</Label><Input className="h-8 text-sm" name="customerDetails.stateCode" value={data.customerDetails.stateCode || ''} onChange={onChange} readOnly={isReadOnly} disabled={isReadOnly} /></div>
          </div>
        </div>
        
        <Separator />

        {/* SAAS: Dynamic Items List Label */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <h5 className="text-sm font-bold text-gray-500 uppercase">{config?.labels?.itemsList || 'Items List'}</h5>
            {!isReadOnly && <Button size="sm" onClick={onAddItem} className="bg-primary hover:opacity-90 h-6 text-sm px-2 text-primary-foreground"><FaPlus className="mr-1 h-2 w-2" /> Add</Button>}
          </div>

          <div className="space-y-2">
            {data.items.map((item, index) => (
              <div key={index} className="grid grid-cols-12 gap-2 border p-1 rounded bg-gray-50/50 items-end">
                <div className="col-span-12 md:col-span-3 space-y-1">
                  {index === 0 && <Label className="text-xs">Description</Label>}
                  {isReadOnly ? <Input className="h-7 text-xs" value={item.desc} readOnly disabled /> : (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline" role="combobox"
                          className={cn("w-full h-7 px-2 text-xs justify-between font-normal overflow-hidden", !item.desc && "text-muted-foreground")}
                        >
                          <span className="truncate block text-left">{item.desc ? item.desc : "Select..."}</span>
                          <ChevronsUpDown className="ml-1 h-3 w-3 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[250px] p-0">
                        <Command>
                          <CommandInput placeholder="Search..." className="text-sm h-8" />
                          <CommandList>
                            <CommandEmpty>No item found.</CommandEmpty>
                            <CommandGroup>
                              {products.map((product) => (
                                <CommandItem key={product._id} value={product.name} onSelect={() => handleProductSelect(index, product.name)} className="text-xs">
                                  <Check className={cn("mr-2 h-3 w-3", item.desc === product.name ? "opacity-100" : "opacity-0")} />
                                  {product.name}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  )}
                </div>

                <div className="col-span-3 md:col-span-2 space-y-1">
                  {index === 0 && <Label className="text-xs">HSN</Label>}
                  <Input className="h-7 text-xs px-1" placeholder="HSN" value={item.hsn || ''} onChange={(e) => onItemChange(index, 'hsn', e.target.value)} readOnly={isReadOnly} disabled={isReadOnly} />
                </div>
                <div className="col-span-3 md:col-span-2 space-y-1">
                  {index === 0 && <Label className="text-xs">Price</Label>}
                  <Input className="h-7 text-xs px-1" type="number" placeholder="₹" value={item.price || ''} onChange={(e) => onItemChange(index, 'price', e.target.value)} readOnly={isReadOnly} disabled={isReadOnly} />
                </div>
                <div className="col-span-3 md:col-span-2 space-y-1">
                  {index === 0 && <Label className="text-xs">GST%</Label>}
                  <Input className="h-7 text-xs px-1" type="number" placeholder="%" value={item.gstRate} onChange={(e) => onItemChange(index, 'gstRate', e.target.value)} readOnly={isReadOnly} disabled={isReadOnly} />
                </div>
                <div className="col-span-2 md:col-span-1.5 space-y-1">
                  {index === 0 && <Label className="text-xs">Qty</Label>}
                  <Input className="h-7 text-xs px-1" type="number" placeholder="0" value={item.qty || ''} onChange={(e) => onItemChange(index, 'qty', e.target.value)} readOnly={isReadOnly} disabled={isReadOnly} />
                </div>
                <div className="col-span-1 flex justify-end">
                  {!isReadOnly && <Button variant="destructive" size="icon" onClick={() => onDeleteItem(index)} className="bg-red-500 hover:bg-red-600 h-7 w-7"><FaTrash className="h-3 w-3" /></Button>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SAAS: Hide Transport section if industry doesn't need it (like Hospital/Grocery) */}
        {config?.features?.showVehicleDetails && (
            <>
                <Separator />
                <div>
                  <h5 className="text-sm font-bold text-gray-500 mb-1 uppercase">Transport / Delivery</h5>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                        <Label className="text-sm">Dispatched Through</Label>
                        <Select 
                            disabled={isReadOnly} 
                            value={data.transportDetails?.dispatchedThrough || 'Truck'} 
                            onValueChange={(val) => {
                                const e = { target: { name: 'transportDetails.dispatchedThrough', value: val } };
                                onChange(e);
                            }}
                        >
                            <SelectTrigger className="w-full h-8 bg-white text-sm"><SelectValue placeholder="Select mode" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Truck">Truck</SelectItem>
                                <SelectItem value="Train">Train</SelectItem>
                                <SelectItem value="Courier">Courier</SelectItem>
                                <SelectItem value="Hand Delivery">Hand Delivery</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    
                    <div className="space-y-1">
                        <Label className="text-sm">Vehicle / GR No.</Label>
                        <Input className="h-8 text-sm" name="transportDetails.vehicleNumber" value={data.transportDetails.vehicleNumber || ''} onChange={onChange} readOnly={isReadOnly} disabled={isReadOnly} placeholder="e.g. UP65 AB 1234" />
                    </div>
                  </div>
                </div>
            </>
        )}
      </CardContent>
    </Card>
  );
};
export default InvoiceForm;