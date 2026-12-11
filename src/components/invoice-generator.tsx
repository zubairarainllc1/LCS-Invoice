"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import type { Invoice, Product } from "@/lib/schema";
import { invoiceSchema } from "@/lib/schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  CalendarIcon,
  PlusCircle,
  Trash2,
  Download,
  Printer,
  ChevronDown,
  Save,
  Eye,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import InvoicePreview from "./invoice-preview";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";

const defaultValues: Invoice = {
  invoiceNameToSave: "",
  companyName: "Land Crop science",
  companyTagline: "Protecting Crop Sustaining Growth",
  companyAddress: "Gulshan-e-Zealpak Society,\nHyderabad C-Block 206.",
  companyPhone: "0312-3519810",
  companyEmail: "mshabir028@gmail.com",
  companyGst: "",
  invoiceNumber: "INV-001",
  invoiceDate: new Date(),
  dealerName: "",
  dealerAddress: "",
  dealerCity: "",
  dealerPhone: "",
  products: [],
  specialDiscount: 0,
  salesTax: 0,
  advanceIncomeTax: 0,
  authorizedSignatory: "Muhammad Shabir",
};


export default function InvoiceGenerator() {
  const { toast } = useToast();
  const [logoPreview, setLogoPreview] = useState<string | null>('/lcs.png');
  const [savedInvoices, setSavedInvoices] = useState<Invoice[]>([]);

  const form = useForm<Invoice>({
    resolver: zodResolver(invoiceSchema),
    defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "products",
  });

  const allFormData = form.watch();

  const handleDiscountChange = (index: number, changedField: 'percentage' | 'amount', value: number) => {
    const product = form.getValues(`products.${index}`);
    const totalPrice = (product.quantity || 0) * (product.unitPrice || 0);

    if (changedField === 'percentage') {
      const newDiscountAmount = (totalPrice * value) / 100;
      form.setValue(`products.${index}.discountAmount`, newDiscountAmount, { shouldValidate: true });
    } else if (changedField === 'amount') {
      if (totalPrice > 0) {
        const newDiscountPercentage = (value / totalPrice) * 100;
        form.setValue(`products.${index}.discountPercentage`, newDiscountPercentage, { shouldValidate: true });
      } else {
        form.setValue(`products.${index}.discountPercentage`, 0, { shouldValidate: true });
      }
    }
  };


  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const storedInvoices = localStorage.getItem("savedInvoices");
      if (storedInvoices) {
        const parsedInvoices = JSON.parse(storedInvoices);
        const invoicesWithDates = parsedInvoices.map((inv: any) => ({
          ...inv,
          invoiceDate: new Date(inv.invoiceDate),
        }));
        setSavedInvoices(invoicesWithDates);
      }
    } catch (error) {
      console.error("Failed to load invoices from local storage", error);
      toast({
        variant: "destructive",
        title: "Error Loading Data",
        description: "Could not load saved invoices from your browser.",
      });
    }
  }, [toast]);

  const handleSaveInvoice = () => {
    form.trigger();
    const currentInvoiceData = form.getValues();

    if (!invoiceSchema.safeParse(currentInvoiceData).success) {
      toast({
        variant: "destructive",
        title: "Invalid Data",
        description: "Please fill out all required fields correctly.",
      });
      return;
    }

    const nameToSave = currentInvoiceData.invoiceNameToSave;

    if (!nameToSave || !nameToSave.trim()) {
      toast({
        variant: "destructive",
        title: "Invoice Name Required",
        description: "Please enter a name to save the invoice.",
      });
      return;
    }

    const invoiceToSave = {
      ...currentInvoiceData,
      companyLogo: logoPreview,
    };

    const existingInvoiceIndex = savedInvoices.findIndex(inv => inv.invoiceNameToSave === nameToSave);
    
    let updatedInvoices;
    if (existingInvoiceIndex > -1) {
      updatedInvoices = [...savedInvoices];
      updatedInvoices[existingInvoiceIndex] = invoiceToSave;
    } else {
      updatedInvoices = [...savedInvoices, invoiceToSave];
    }
    
    setSavedInvoices(updatedInvoices);
    localStorage.setItem("savedInvoices", JSON.stringify(updatedInvoices));
    
    toast({
      title: "Invoice Saved",
      description: `Invoice "${nameToSave}" has been saved.`,
    });
  };

  const handleLoadInvoice = (invoice: Invoice) => {
    const invoiceWithDate = {
      ...invoice,
      invoiceDate: new Date(invoice.invoiceDate),
    };
    form.reset(invoiceWithDate);
    setLogoPreview(invoice.companyLogo || '/lcs.png');
    toast({
      title: "Invoice Loaded",
      description: `Invoice "${invoice.invoiceNameToSave}" has been loaded.`,
    });
  };

  const handleDeleteInvoice = (invoiceName: string) => {
    const updatedInvoices = savedInvoices.filter(inv => inv.invoiceNameToSave !== invoiceName);
    setSavedInvoices(updatedInvoices);
    localStorage.setItem("savedInvoices", JSON.stringify(updatedInvoices));
    toast({
      variant: "destructive",
      title: "Invoice Deleted",
      description: `Invoice "${invoiceName}" has been deleted.`,
    });
    // If the deleted invoice was the one currently loaded, reset the form
    if (form.getValues().invoiceNameToSave === invoiceName) {
        form.reset(defaultValues);
        setLogoPreview('/lcs.png');
    }
  };

  const openPreview = () => {
     form.trigger();
    const currentInvoiceData = form.getValues();
     if (!invoiceSchema.safeParse(currentInvoiceData).success) {
       toast({
        variant: "destructive",
        title: "Cannot generate preview",
        description: "Please fill out all required fields correctly before previewing.",
      });
      return;
    }

    try {
      sessionStorage.setItem('invoicePreviewData', JSON.stringify({ data: currentInvoiceData, logo: logoPreview }));
      const previewUrl = new URL('/preview', window.location.origin);
      window.open(previewUrl.toString(), '_blank');
    } catch (e) {
      console.error("Failed to open preview", e);
      toast({
        variant: "destructive",
        title: "Could not open preview",
        description: "An error occurred while preparing the data for preview.",
      });
    }
  };


  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setLogoPreview(result);
        form.setValue("companyLogo", result, { shouldValidate: true });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePrintOrDownload = () => {
    form.trigger();
    const currentInvoiceData = form.getValues();
    if (!invoiceSchema.safeParse(currentInvoiceData).success) {
      toast({
        variant: "destructive",
        title: "Cannot generate PDF",
        description: "Please fill out all required fields correctly before printing or downloading.",
      });
      return;
    }
    try {
      sessionStorage.setItem('invoicePreviewData', JSON.stringify({ data: currentInvoiceData, logo: logoPreview }));
      const printUrl = new URL('/preview?print=true', window.location.origin);
      window.open(printUrl.toString(), '_blank');
    } catch (e) {
       console.error("Failed to open print preview", e);
       toast({
        variant: "destructive",
        title: "Could not open print preview",
        description: "An error occurred while preparing the data for printing.",
      });
    }
  };
  
  const { grossTotal, totalDiscount } = allFormData.products.reduce(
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

  const finalNetTotal = grossTotal - totalDiscount;
  const specialDiscountAmount = Number(allFormData.specialDiscount) || 0;
  const subTotalAfterSpecialDiscount = finalNetTotal - specialDiscountAmount;
  const salesTaxPercentage = Number(allFormData.salesTax) || 0;
  const advanceIncomeTaxPercentage = Number(allFormData.advanceIncomeTax) || 0;
  const salesTaxAmount = (subTotalAfterSpecialDiscount * salesTaxPercentage) / 100;
  const advanceIncomeTaxAmount = (subTotalAfterSpecialDiscount * advanceIncomeTaxPercentage) / 100;
  const finalInvoiceValue = subTotalAfterSpecialDiscount + salesTaxAmount + advanceIncomeTaxAmount;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-8 p-2 sm:p-4 md:p-8">
      <div className="no-print">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8">
            <div>
                <h1 className="text-xl sm:text-3xl font-bold text-foreground font-headline">LCS Invoice</h1>
                <p className="text-sm text-muted-foreground">Create and manage professional invoices with ease.</p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  Saved Invoices <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {savedInvoices.length === 0 ? (
                  <DropdownMenuItem disabled>No saved invoices</DropdownMenuItem>
                ) : (
                  savedInvoices.map((inv, index) => (
                    <DropdownMenuItem key={index} onSelect={() => handleLoadInvoice(inv)} className="flex justify-between items-center cursor-pointer">
                      <span className="flex-grow">{inv.invoiceNameToSave}</span>
                       <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteInvoice(inv.invoiceNameToSave!);
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuContent>
            </DropdownMenu>
        </div>


        <Form {...form}>
          <form className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl sm:text-2xl">Company Information</CardTitle>
                <CardDescription>
                  Enter your company's details. This will appear on the invoice.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="companyLogo"
                  render={() => (
                    <FormItem>
                      <FormLabel>Company Logo</FormLabel>
                      <FormControl>
                        <Input type="file" accept="image/*" onChange={handleLogoChange} className="file:text-primary file:font-medium text-xs h-9"/>
                      </FormControl>
                      {logoPreview && (
                        <div className="mt-4 p-4 border rounded-md flex items-center justify-center">
                           <Image src={logoPreview} alt="Logo Preview" width={100} height={100} className="rounded-md object-contain" />
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="companyName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Your Company Name" {...field} className="h-8 text-xs sm:h-9 sm:text-sm"/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="companyTagline"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tagline (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Your company tagline" {...field} className="h-8 text-xs sm:h-9 sm:text-sm"/>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="companyAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Your company address" {...field} className="text-xs sm:text-sm" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="companyPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Your company phone" {...field} className="h-8 text-xs sm:h-9 sm:text-sm"/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="companyEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="Your company email" {...field} className="h-8 text-xs sm:h-9 sm:text-sm"/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="companyGst"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>GST / NTN Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Your company GST/NTN" {...field} className="h-8 text-xs sm:h-9 sm:text-sm"/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-xl sm:text-2xl">Invoice & Customer Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <FormField
                  control={form.control}
                  name="invoiceNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Invoice Number</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. INV-001" {...field} className="h-8 text-xs sm:h-9 sm:text-sm"/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="invoiceDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col pt-2">
                       <FormLabel className="mb-[10px]">Invoice Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "pl-3 text-left font-normal text-xs h-9 sm:h-10 sm:text-sm",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date > new Date() || date < new Date("1900-01-01")
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="dealerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Customer Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Your customer's name" {...field} className="h-8 text-xs sm:h-9 sm:text-sm"/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="dealerPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Customer Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="Your customer's phone" {...field} className="h-8 text-xs sm:h-9 sm:text-sm"/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                    control={form.control}
                    name="dealerAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Customer Address</FormLabel>
                        <FormControl>
                          <Input placeholder="Your customer's address" {...field} className="h-8 text-xs sm:h-9 sm:text-sm"/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="dealerCity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Area / City</FormLabel>
                        <FormControl>
                          <Input placeholder="Customer's area or city" {...field} className="h-8 text-xs sm:h-9 sm:text-sm"/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-xl sm:text-2xl">Products</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto -mx-4 sm:-mx-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[40px] p-2 text-xs">Sr.</TableHead>
                        <TableHead className="min-w-[180px] p-2 text-xs">Item</TableHead>
                        <TableHead className="min-w-[120px] p-2 text-xs">Packing</TableHead>
                        <TableHead className="min-w-[100px] p-2 text-xs">Size</TableHead>
                        <TableHead className="min-w-[120px] p-2 text-xs">Qty</TableHead>
                        <TableHead className="min-w-[140px] p-2 text-xs">Unit Price</TableHead>
                        <TableHead className="min-w-[120px] p-2 text-xs text-right">Total Price</TableHead>
                        <TableHead className="min-w-[140px] p-2 text-xs">Discount %</TableHead>
                        <TableHead className="min-w-[140px] p-2 text-xs">Discount Amount</TableHead>
                        <TableHead className="min-w-[120px] p-2 text-xs text-right">Net Amount</TableHead>
                        <TableHead className="w-[50px] p-2"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {fields.map((item, index) => {
                        const product = allFormData.products[index];
                        const totalPrice = (Number(product?.quantity) || 0) * (Number(product?.unitPrice) || 0);
                        const netAmount = totalPrice - (Number(product?.discountAmount) || 0);
                        return (
                        <TableRow key={item.id}>
                          <TableCell className="p-2 text-sm">{index + 1}</TableCell>
                          <TableCell className="p-2"><FormField control={form.control} name={`products.${index}.item`} render={({ field }) => <Textarea {...field} rows={2} className="text-xs sm:text-sm min-h-0"/>} /></TableCell>
                          <TableCell className="p-2"><FormField control={form.control} name={`products.${index}.packing`} render={({ field }) => <Input {...field} className="h-9 text-xs sm:h-9 sm:text-sm"/>} /></TableCell>
                          <TableCell className="p-2"><FormField control={form.control} name={`products.${index}.size`} render={({ field }) => <Input {...field} className="h-9 text-xs sm:h-9 sm:text-sm"/>} /></TableCell>
                          <TableCell className="p-2"><FormField control={form.control} name={`products.${index}.quantity`} render={({ field }) => <Input type="number" {...field} onChange={e => field.onChange(e.target.value === '' ? '' : e.target.valueAsNumber)} value={field.value ?? ''} className="h-9 text-xs sm:h-9 sm:text-sm min-w-[140px]"/>} /></TableCell>
                          <TableCell className="p-2"><FormField control={form.control} name={`products.${index}.unitPrice`} render={({ field }) => <Input type="number" {...field} onChange={e => field.onChange(e.target.value === '' ? '' : e.target.valueAsNumber)} value={field.value ?? ''} className="h-9 text-xs sm:h-9 sm:text-sm min-w-[160px]"/>} /></TableCell>
                          <TableCell className="p-2 text-right text-sm font-medium">{totalPrice.toFixed(2)}</TableCell>
                          <TableCell className="p-2">
                            <FormField 
                              control={form.control} 
                              name={`products.${index}.discountPercentage`} 
                              render={({ field }) => (
                                <Input type="number" {...field}
                                  value={field.value ?? ''}
                                  onChange={e => {
                                    const val = e.target.value;
                                    field.onChange(val === '' ? '' : Number(val));
                                    handleDiscountChange(index, 'percentage', Number(val));
                                  }} className="h-9 text-xs sm:h-9 sm:text-sm min-w-[160px]"
                                />
                              )} 
                            />
                          </TableCell>
                          <TableCell className="p-2">
                             <FormField 
                              control={form.control} 
                              name={`products.${index}.discountAmount`} 
                              render={({ field }) => (
                                <Input type="number" {...field} 
                                   value={field.value ?? ''}
                                   onChange={e => {
                                    const val = e.target.value;
                                    field.onChange(val === '' ? '' : Number(val));
                                    handleDiscountChange(index, 'amount', Number(val));
                                  }} className="h-9 text-xs sm:h-9 sm:text-sm min-w-[160px]"
                                />
                              )} 
                            />
                          </TableCell>
                          <TableCell className="p-2 text-right text-sm font-medium">{netAmount.toFixed(2)}</TableCell>
                          <TableCell className="p-2"><Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="h-9 w-9"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                        </TableRow>
                      )})}
                    </TableBody>
                  </Table>
                </div>

                <Button type="button" variant="outline" onClick={() => append({ item: "", quantity: 1, unitPrice: 0, packing: "", size: "", discountPercentage: 0, discountAmount: 0 })} className="mt-4">
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Product
                </Button>
                 {form.formState.errors.products?.message && (
                    <p className="text-sm font-medium text-destructive mt-2">{form.formState.errors.products.message}</p>
                )}
                 {fields.length === 0 && !form.formState.errors.products?.message && (
                    <p className="text-sm text-muted-foreground mt-2">
                        Click "Add Product" to start building your invoice.
                    </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-xl sm:text-2xl">Totals &amp; Footer</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                 <div className="flex justify-center sm:justify-end">
                    <div className="w-full max-w-sm space-y-3 text-xs sm:text-sm">
                        <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Gross Total:</span>
                            <span className="font-semibold w-28 sm:w-32 text-right">Rs {grossTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Total Discount:</span>
                            <span className="font-semibold w-28 sm:w-32 text-right">Rs {totalDiscount.toFixed(2)}</span>
                        </div>
                         <div className="flex justify-between items-center font-medium">
                            <span className="text-muted-foreground">Net Total:</span>
                            <span className="font-semibold w-28 sm:w-32 text-right">Rs {finalNetTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <Label htmlFor="specialDiscount" className="text-muted-foreground">Special Discount:</Label>
                            <FormField control={form.control} name="specialDiscount" render={({ field }) => (<Input id="specialDiscount" type="number" {...field} onChange={e => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} value={field.value ?? ''} className="w-28 sm:w-32 text-right h-8 text-xs sm:text-sm" />)} />
                        </div>
                        <Separator/>
                        <div className="flex justify-between items-center">
                          <Label htmlFor="salesTax" className="text-muted-foreground">Sales Tax (%):</Label>
                          <FormField control={form.control} name="salesTax" render={({ field }) => (<Input id="salesTax" type="number" {...field} onChange={e => field.onChange(e.target.value === '' ? '' : e.target.valueAsNumber)} value={field.value ?? ''} className="w-28 sm:w-32 text-right h-8 text-xs sm:text-sm" />)} />
                      </div>
                      <div className="flex justify-between items-center">
                          <Label htmlFor="advanceIncomeTax" className="text-muted-foreground">Advance Income Tax (%):</Label>
                          <FormField control={form.control} name="advanceIncomeTax" render={({ field }) => (<Input id="advanceIncomeTax" type="number" {...field} onChange={e => field.onChange(e.target.value === '' ? '' : e.target.valueAsNumber)} value={field.value ?? ''} className="w-28 sm:w-32 text-right h-8 text-xs sm:text-sm" />)} />
                      </div>
                      <Separator/>
                      <div className="flex justify-between items-center bg-primary/10 p-2 rounded-md">
                          <span className="text-sm sm:text-base font-bold text-primary">Invoice Value:</span>
                          <span className="text-sm sm:text-base font-bold w-28 sm:w-32 text-right text-primary">Rs {finalInvoiceValue.toFixed(2)}</span>
                      </div>
                   </div>
                 </div>

                <Separator />
                
                <FormField control={form.control} name="authorizedSignatory" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Authorized Signature Name</FormLabel>
                      <FormControl><Input placeholder="e.g., John Doe" {...field} className="h-8 text-xs sm:h-9 sm:text-sm"/></FormControl>
                    </FormItem>
                  )}
                />
                
                <Separator className="my-6" />

                <div className="space-y-2">
                    <Label>Invoice Save Name</Label>
                    <div className="flex gap-2">
                        <FormField
                            control={form.control}
                            name="invoiceNameToSave"
                            render={({ field }) => (
                                <FormItem className="flex-grow">
                                    <FormControl>
                                        <Input
                                            placeholder="e.g., Q1 Invoice for Farm Supplies"
                                            {...field}
                                            value={field.value ?? ""}
                                            className="h-8 text-xs sm:h-9 sm:text-sm"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="button" onClick={handleSaveInvoice}>
                            <Save className="mr-2 h-4 w-4" /> Save
                        </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Save the current invoice to your browser's local storage for later use.
                    </p>
                </div>
              </CardContent>
            </Card>
            
          </form>
        </Form>

        <div className="lg:hidden mt-8">
            <Card>
                <CardHeader>
                    <CardTitle>Preview Invoice</CardTitle>
                    <CardDescription>
                        Preview your invoice in a new tab, ready for printing.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     <Button onClick={openPreview} className="w-full">
                        <Eye className="mr-2 h-4 w-4" /> Open Preview
                    </Button>
                </CardContent>
            </Card>
        </div>
      </div>

      <div className="relative hidden lg:block">
        <div className="lg:sticky top-8 print-container">
            <div className="flex items-center justify-between mb-4 no-print">
                <h2 className="text-lg sm:text-2xl font-bold font-headline">Invoice Preview</h2>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handlePrintOrDownload} className="bg-accent/10 hover:bg-accent/20 border-accent/20">
                        <Download className="mr-2 h-4 w-4" />
                        Download
                    </Button>
                    <Button variant="default" size="sm" onClick={handlePrintOrDownload}>
                        <Printer className="mr-2 h-4 w-4" />
                        Print
                    </Button>
                </div>
            </div>
            <div className="print-area">
                <InvoicePreview data={allFormData} logo={logoPreview} />
            </div>
        </div>
      </div>
    </div>
  );
}
