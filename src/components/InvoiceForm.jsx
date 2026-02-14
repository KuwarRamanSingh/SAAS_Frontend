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

const InvoiceForm = ({ data, onChange, onTaxTypeChange, onAddItem, onDeleteItem, onItemChange, isReadOnly }) => {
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
    <Card className={`mb-4 shadow-sm border ${isReadOnly ? 'bg-gray-100' : 'bg-white'}`}>
      <CardHeader className={`${isReadOnly ? "bg-gray-500" : "bg-blue-600"} text-white rounded-t-lg py-3`}>
        <CardTitle className="text-lg font-semibold">{isReadOnly ? "Invoice Details (Locked)" : "Invoice Details"}</CardTitle>
      </CardHeader>

      <CardContent className="p-4 space-y-4">

        {/* Row 1: Invoice No & Date */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1"><Label>Invoice No</Label><Input value={data.invoiceNumber || ''} readOnly className="bg-gray-200 font-bold" /></div>
          <div className="space-y-1"><Label>Date</Label><Input type="date" name="date" value={data.date || ''} onChange={onChange} readOnly={isReadOnly} disabled={isReadOnly} className={isReadOnly ? "bg-gray-100" : "bg-white"} /></div>
        </div>

        {/* Tax Type Dropdown */}
        <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
          <Label className="mb-2 block font-bold text-yellow-800">Tax Type</Label>
          <Select disabled={isReadOnly} value={data.taxType || 'Local'} onValueChange={(val) => onTaxTypeChange && onTaxTypeChange(val)}>
            <SelectTrigger className="w-full bg-white"><SelectValue placeholder="Select Tax Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Local">Local (CGST + SGST)</SelectItem>
              <SelectItem value="Interstate">Interstate (IGST)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Separator />

        {/* Customer Details */}
        <div>
          <h5 className="text-sm font-medium text-gray-500 mb-2 uppercase">Customer Details</h5>
          <div className="grid grid-cols-2 gap-4 mb-3">
            <div className="space-y-1"><Label>Name</Label><Input name="customerDetails.name" value={data.customerDetails.name || ''} onChange={onChange} readOnly={isReadOnly} disabled={isReadOnly} /></div>
            <div className="space-y-1"><Label>GSTIN</Label><Input name="customerDetails.gstin" value={data.customerDetails.gstin || ''} onChange={onChange} readOnly={isReadOnly} disabled={isReadOnly} /></div>
          </div>
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-8 space-y-1"><Label>Address</Label><Input name="customerDetails.address" value={data.customerDetails.address || ''} onChange={onChange} readOnly={isReadOnly} disabled={isReadOnly} /></div>
            <div className="col-span-4 space-y-1"><Label>State Code</Label><Input name="customerDetails.stateCode" value={data.customerDetails.stateCode || ''} onChange={onChange} readOnly={isReadOnly} disabled={isReadOnly} /></div>
          </div>
        </div>
        <Separator />

        {/* Items List */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <h5 className="text-sm font-medium text-gray-500 uppercase">Items List</h5>
            {!isReadOnly && <Button size="sm" onClick={onAddItem} className="bg-green-600 hover:bg-green-700 h-8"><FaPlus className="mr-1 h-3 w-3" /> Add Item</Button>}
          </div>

          <div className="space-y-2">
            {data.items.map((item, index) => (
              <div key={index} className="grid grid-cols-12 gap-2 border p-2 rounded-md bg-gray-50/50 items-end">

                {/* 1. Item Name (4 cols) */}
                <div className="col-span-12 md:col-span-4 space-y-1">
                  {index === 0 && <Label className="text-xs">Item Name</Label>}
                  {isReadOnly ? <Input value={item.desc} readOnly disabled /> : (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "w-full justify-between font-normal overflow-hidden",
                            !item.desc && "text-muted-foreground"
                          )}
                        >
                          <span className="truncate block text-left">
                            {item.desc ? item.desc : "Select..."}
                          </span>

                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[250px] p-0">
                        <Command>
                          <CommandInput placeholder="Search..." />
                          <CommandList>
                            <CommandEmpty>No item found.</CommandEmpty>
                            <CommandGroup>
                              {products.map((product) => (
                                <CommandItem key={product._id} value={product.name} onSelect={() => handleProductSelect(index, product.name)}>
                                  <Check className={cn("mr-2 h-4 w-4", item.desc === product.name ? "opacity-100" : "opacity-0")} />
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

                {/* 2. HSN */}
                <div className="col-span-3 md:col-span-1 space-y-1">
                  {index === 0 && <Label className="text-xs">HSN</Label>}
                  <Input placeholder="HSN" value={item.hsn || ''} onChange={(e) => onItemChange(index, 'hsn', e.target.value)} readOnly={isReadOnly} disabled={isReadOnly} />
                </div>

                {/* 3. Price */}
                <div className="col-span-3 md:col-span-2 space-y-1">
                  {index === 0 && <Label className="text-xs">Price</Label>}
                  <Input type="number" placeholder="₹" value={item.price || ''} onChange={(e) => onItemChange(index, 'price', e.target.value)} readOnly={isReadOnly} disabled={isReadOnly} />
                </div>

                {/* 4. GST % */}
                <div className="col-span-3 md:col-span-2 space-y-1">
                  {index === 0 && <Label className="text-xs">GST%</Label>}
                  {/* Added key to force re-render if needed, removed restrictive styling */}
                  <Input
                    type="number"
                    placeholder="%"
                    value={item.gstRate}
                    onChange={(e) => onItemChange(index, 'gstRate', e.target.value)}
                    readOnly={isReadOnly}
                    disabled={isReadOnly}
                  />
                </div>

                {/* 5. Qty (2 cols) */}
                <div className="col-span-2 md:col-span-2 space-y-1">
                  {index === 0 && <Label className="text-xs">Qty</Label>}
                  <Input type="number" placeholder="0" value={item.qty || ''} onChange={(e) => onItemChange(index, 'qty', e.target.value)} readOnly={isReadOnly} disabled={isReadOnly} />
                </div>

                {/* 6. Delete (1 col) */}
                <div className="col-span-1 flex justify-end">
                  {!isReadOnly && <Button variant="destructive" size="icon" onClick={() => onDeleteItem(index)} className="bg-red-500 hover:bg-red-600 h-9 w-9"><FaTrash className="h-3 w-3" /></Button>}
                </div>

              </div>
            ))}
          </div>
        </div>
        <Separator className="mt-4" />

        {/* Transport */}
        <div className="mt-4">
          <h5 className="text-sm font-medium text-gray-500 mb-2 uppercase">Transport</h5>
          <div className="grid grid-cols-2 gap-4"><div className="space-y-1"><Label>Vehicle No.</Label><Input name="transportDetails.vehicleNumber" value={data.transportDetails.vehicleNumber || ''} onChange={onChange} readOnly={isReadOnly} disabled={isReadOnly} /></div></div>
        </div>
      </CardContent>
    </Card>
  );
};
export default InvoiceForm;