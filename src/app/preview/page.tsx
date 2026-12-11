'use client';

import { useState, useEffect } from 'react';
import InvoicePreview from '@/components/invoice-preview';
import type { Invoice } from '@/lib/schema';
import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function PreviewPage() {
  const [previewData, setPreviewData] = useState<{ data: Invoice; logo: string | null } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedData = sessionStorage.getItem('invoicePreviewData');
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        // Date objects are stored as strings in JSON. Need to convert them back.
        if(parsedData.data.invoiceDate) {
            parsedData.data.invoiceDate = new Date(parsedData.data.invoiceDate);
        }
        setPreviewData(parsedData);
      }
    } catch (error) {
      console.error("Failed to load preview data from session storage", error);
    } finally {
        setIsLoading(false);
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('print') === 'true') {
        setTimeout(() => {
            window.print();
        }, 500);
    }

  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-muted/40 p-8">
             <div className="w-full max-w-[210mm] min-h-[297mm] bg-card p-8 space-y-8 shadow-lg">
                <div className="flex justify-between items-start">
                    <div className="w-1/3 space-y-4">
                        <Skeleton className="h-20 w-2/3" />
                        <Skeleton className="h-5 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                    </div>
                    <div className="w-1/4 space-y-2 text-right">
                         <Skeleton className="h-8 w-full" />
                         <Skeleton className="h-5 w-2/3 ml-auto" />
                         <Skeleton className="h-5 w-2/3 ml-auto" />
                    </div>
                </div>
                 <div className="flex justify-between items-start">
                    <div className="w-1/3 space-y-2">
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-5 w-2/3" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                    </div>
                     <div className="w-1/3 space-y-2 text-right">
                        <Skeleton className="h-4 w-1/4 ml-auto" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4 ml-auto" />
                         <Skeleton className="h-4 w-1/2 ml-auto" />
                    </div>
                </div>
                <Skeleton className="h-48 w-full" />
                <div className="flex justify-end">
                    <div className="w-1/2 space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-20 w-full" />
                    </div>
                </div>
             </div>
        </div>
    );
  }

  if (!previewData) {
    return (
        <div className="flex items-center justify-center h-screen">
            <p className="text-destructive font-semibold">No preview data found. Please generate an invoice first.</p>
        </div>
    );
  }

  return (
    <main className="bg-muted/40 no-print-bg">
        <div className="flex justify-between items-center p-4 no-print border-b bg-background sticky top-0 z-10">
            <h1 className="text-lg font-bold">Invoice Preview</h1>
            <Button variant="default" size="sm" onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" />
                Print / Save as PDF
            </Button>
        </div>
        <div className="p-8 flex justify-center overflow-x-auto">
             <div className="print-area">
                <InvoicePreview data={previewData.data} logo={previewData.logo} />
            </div>
        </div>
    </main>
  );
}
