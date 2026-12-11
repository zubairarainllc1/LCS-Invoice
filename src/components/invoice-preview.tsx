"use client";

import type { Invoice, Product } from "@/lib/schema";
import Image from "next/image";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";

interface InvoicePreviewProps {
  data: Invoice;
  logo: string | null;
}

const LeafIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-primary">
      <path d="M11 20A7 7 0 0 1 4 13H2a9 9 0 0 0 18 0h-2a7 7 0 0 1-7 7Z" />
      <path d="M12 10a4 4 0 0 0-4-4H6c0 4.42 2.69 8 6 8s6-3.58 6-8h-2a4 4 0 0 0-4 4Z" />
    </svg>
)

export default function InvoicePreview({ data, logo }: InvoicePreviewProps) {
    const { grossTotal, totalDiscount } = data.products.reduce(
    (acc, p) => {
        const product = p as Product;
        const quantity = Number(product.quantity) || 0;
        const unitPrice = Number(product.unitPrice) || 0;
        const totalPrice = quantity * unitPrice;
        const discountAmount = Number(product.discountAmount) || 0;
        
        acc.grossTotal += totalPrice;
        acc.totalDiscount += discountAmount;
        return acc;
    }, { grossTotal: 0, totalDiscount: 0 }
  );

  const netTotal = grossTotal - totalDiscount;
  const specialDiscountAmount = Number(data.specialDiscount) || 0;
  const subtotalAfterSpecialDiscount = netTotal - specialDiscountAmount;

  const salesTaxPercentage = Number(data.salesTax) || 0;
  const advanceIncomeTaxPercentage = Number(data.advanceIncomeTax) || 0;

  const salesTaxAmount = (subtotalAfterSpecialDiscount * salesTaxPercentage) / 100;
  const advanceIncomeTaxAmount = (subtotalAfterSpecialDiscount * advanceIncomeTaxPercentage) / 100;

  const invoiceValue = subtotalAfterSpecialDiscount + salesTaxAmount + advanceIncomeTaxAmount;


  return (
    <Card className="w-full max-w-[210mm] min-h-[297mm] mx-auto p-8 shadow-lg print:shadow-none print:border-none print:p-8 bg-card text-[9px] leading-normal print:leading-snug font-body">
      <div className="flex flex-col h-full">
          <header className="flex flex-row justify-between items-start gap-4 mb-8 pb-4 border-b-2 border-primary">
            <div className="flex items-center gap-4">
               {logo ? (
                <Image src={logo} alt="Company Logo" width={100} height={100} className="object-contain max-h-20" />
              ) : (
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                        <LeafIcon />
                    </div>
                </div>
              )}
               <div>
                 <h1 className="text-lg font-bold text-foreground">{data.companyName || "Company Name"}</h1>
                 <p className="text-muted-foreground">{data.companyTagline}</p>
               </div>
            </div>
            <div className="text-right">
                <h2 className="text-xl font-bold uppercase text-primary tracking-wider">Invoice</h2>
                <div className="mt-2 space-y-1 text-muted-foreground">
                    <p><span className="font-semibold text-foreground">Invoice #</span> {data.invoiceNumber}</p>
                    <p><span className="font-semibold text-foreground">Date:</span> {data.invoiceDate ? format(data.invoiceDate, 'PPP') : ''}</p>
                </div>
            </div>
          </header>
          
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-muted-foreground uppercase text-[9px] tracking-wider mb-2">Billed To</h3>
              <div className="space-y-1 text-foreground">
                <p className="font-bold text-xs">{data.dealerName}</p>
                <p>{data.dealerAddress}</p>
                <p>{data.dealerCity}</p>
                <p>{data.dealerPhone}</p>
              </div>
            </div>
            <div className="text-right">
              <h3 className="font-semibold text-muted-foreground uppercase text-[9px] tracking-wider mb-2">From</h3>
              <div className="space-y-1 text-foreground whitespace-pre-line">
                 <p>{data.companyAddress}</p>
                <p>{data.companyPhone}</p>
                <p>{data.companyEmail}</p>
                <p>GST/NTN: {data.companyGst}</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto flex-grow">
            <Table className="mb-8 w-full">
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50 border-b-primary/20">
                  <TableHead className="py-1 px-1.5 w-[25px] font-semibold text-foreground whitespace-nowrap text-[8px]">Sr.</TableHead>
                  <TableHead className="py-1 px-1.5 font-semibold text-foreground text-[8px]">Item</TableHead>
                  <TableHead className="py-1 px-1.5 font-semibold text-foreground whitespace-nowrap text-[8px]">Packing</TableHead>
                  <TableHead className="py-1 px-1.5 font-semibold text-foreground whitespace-nowrap text-[8px]">Size</TableHead>
                  <TableHead className="py-1 px-1.5 text-left font-semibold text-foreground whitespace-nowrap text-[8px]">Qty</TableHead>
                  <TableHead className="py-1 px-1.5 text-left font-semibold text-foreground whitespace-nowrap text-[8px]">Unit Price</TableHead>
                  <TableHead className="py-1 px-1.5 text-left font-semibold text-foreground whitespace-nowrap text-[8px]">Total Price</TableHead>
                  <TableHead className="py-1 px-1.5 text-left font-semibold text-foreground whitespace-nowrap text-[8px]">Discount %</TableHead>
                  <TableHead className="py-1 px-1.5 text-left font-semibold text-foreground whitespace-nowrap text-[8px]">Discount Amount</TableHead>
                  <TableHead className="py-1 px-1.5 text-left font-semibold text-foreground whitespace-nowrap text-[8px]">Net Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.products?.map((product, index) => {
                  const totalPrice = (Number(product.quantity) || 0) * (Number(product.unitPrice) || 0);
                  const netAmount = totalPrice - (Number(product.discountAmount) || 0);
                  return (
                  <TableRow key={index} className="border-b text-[8px]">
                    <TableCell className="py-1 px-1.5 text-center font-normal">{index + 1}</TableCell>
                    <TableCell className="py-1 px-1.5 whitespace-pre-wrap break-words font-normal leading-tight">{product.item}</TableCell>
                    <TableCell className="py-1 px-1.5 whitespace-nowrap font-normal">{product.packing}</TableCell>
                    <TableCell className="py-1 px-1.5 whitespace-nowrap font-normal">{product.size}</TableCell>
                    <TableCell className="py-1 px-1.5 text-left whitespace-nowrap font-normal">{product.quantity}</TableCell>
                    <TableCell className="py-1 px-1.5 text-left whitespace-nowrap font-normal">{(Number(product.unitPrice) || 0).toFixed(2)}</TableCell>
                    <TableCell className="py-1 px-1.5 text-left whitespace-nowrap font-normal">{totalPrice.toFixed(2)}</TableCell>
                    <TableCell className="py-1 px-1.5 text-left whitespace-nowrap font-normal">{(Number(product.discountPercentage) || 0).toFixed(1)}</TableCell>
                    <TableCell className="py-1 px-1.5 text-left whitespace-nowrap font-normal">{(Number(product.discountAmount) || 0).toFixed(2)}</TableCell>
                    <TableCell className="py-1 px-1.5 text-left font-normal whitespace-nowrap">{netAmount.toFixed(2)}</TableCell>
                  </TableRow>
                )})}
              </TableBody>
            </Table>
          </div>
      
          <div className="pt-8 flex flex-row justify-end">
                <div className="w-full max-w-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-center gap-4 rounded-md border p-2 text-[8px]">
                      <div className="flex items-center gap-1">
                          <span className="text-muted-foreground">Gross Total:</span>
                          <span className="font-semibold">Rs {grossTotal.toFixed(2)}</span>
                      </div>
                      <Separator orientation="vertical" className="h-4" />
                      <div className="flex items-center gap-1">
                          <span className="text-muted-foreground">Total Discount:</span>
                          <span className="font-semibold">Rs {totalDiscount.toFixed(2)}</span>
                      </div>
                      <Separator orientation="vertical" className="h-4" />
                      <div className="flex items-center gap-1">
                          <span className="text-muted-foreground">Net Total:</span>
                          <span className="font-bold">Rs {netTotal.toFixed(2)}</span>
                      </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1 text-[8px] border rounded-md p-2">
                           <div className="flex justify-between">
                              <span className="text-muted-foreground">Special Discount:</span>
                              <span className="font-medium">Rs {specialDiscountAmount.toFixed(2)}</span>
                          </div>
                          <Separator className="my-1"/>
                          <div className="flex justify-between">
                              <span className="text-muted-foreground">Sales Tax ({salesTaxPercentage}%):</span>
                              <span className="font-medium">{salesTaxAmount.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                              <span className="text-muted-foreground">Adv. Income Tax ({advanceIncomeTaxPercentage}%):</span>
                              <span className="font-medium">{advanceIncomeTaxAmount.toFixed(2)}</span>
                          </div>
                      </div>
                      <Card className="bg-primary/10 border-primary">
                        <CardContent className="p-1 flex flex-col items-center justify-center text-center">
                            <span className="font-bold text-[8px] text-primary uppercase tracking-wider">Invoice Value</span>
                            <span className="font-bold text-xs text-primary">Rs {invoiceValue.toFixed(2)}</span>
                        </CardContent>
                      </Card>
                  </div>
              </div>
            </div>
          <div className="mt-8 flex justify-end">
              <div className="text-center">
                  <div className="border-t-2 border-foreground pt-2 mt-8 inline-block px-12">{data.authorizedSignatory || '.........................'}</div>
                  <p className="font-semibold text-foreground">Authorized Signature</p>
              </div>
          </div>
          <p className="font-semibold text-primary text-center mt-4">Thank you for your business!</p>
      </div>
    </Card>
  );
}
