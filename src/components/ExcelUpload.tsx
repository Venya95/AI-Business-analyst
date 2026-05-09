import { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Upload, FileSpreadsheet, Check, AlertCircle, Download } from 'lucide-react';
import { toast } from 'sonner';

interface ExcelUploadProps {
  type: 'products' | 'revenue';
  onImport: (data: Record<string, unknown>[]) => Promise<void>;
}

const PRODUCT_COLUMNS = ['product_name', 'category', 'price', 'cost', 'units_sold', 'marketing_spend', 'rating', 'region'];
const REVENUE_COLUMNS = ['month', 'revenue'];

export default function ExcelUpload({ type, onImport }: ExcelUploadProps) {
  const [preview, setPreview] = useState<Record<string, unknown>[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const expectedCols = type === 'products' ? PRODUCT_COLUMNS : REVENUE_COLUMNS;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setPreview([]);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target?.result, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);

        if (json.length === 0) {
          setError('The Excel file is empty.');
          return;
        }

        const fileHeaders = Object.keys(json[0]).map(h => h.toLowerCase().trim().replace(/\s+/g, '_'));
        const missing = expectedCols.filter(c => !fileHeaders.includes(c));

        if (missing.length > 0) {
          setError(`Missing columns: ${missing.join(', ')}. Please check the template below.`);
          return;
        }

        // Normalize keys
        const normalized = json.map(row => {
          const obj: Record<string, unknown> = {};
          Object.entries(row).forEach(([key, val]) => {
            obj[key.toLowerCase().trim().replace(/\s+/g, '_')] = val;
          });
          return obj;
        });

        setHeaders(expectedCols);
        setPreview(normalized.slice(0, 10));
        // Store full data for import
        (window as any).__excelImportData = normalized;
      } catch {
        setError('Could not read the file. Please upload a valid .xlsx or .xls file.');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleImport = async () => {
    const data = (window as any).__excelImportData;
    if (!data || data.length === 0) return;
    setImporting(true);
    try {
      await onImport(data);
      toast.success(`${data.length} ${type === 'products' ? 'products' : 'revenue entries'} imported!`);
      setPreview([]);
      setHeaders([]);
      delete (window as any).__excelImportData;
      if (fileRef.current) fileRef.current.value = '';
    } catch {
      toast.error('Import failed. Please try again.');
    }
    setImporting(false);
  };

  const downloadTemplate = () => {
    const ws = XLSX.utils.aoa_to_sheet([
      expectedCols,
      ...(type === 'products'
        ? [['Widget A', 'Electronics', 1200, 800, 500, 5000, 4.2, 'North']]
        : [['Jan', 500000], ['Feb', 620000]])
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, `${type}_template.xlsx`);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
            <FileSpreadsheet className="h-5 w-5 text-accent" />
          </div>
          <div>
            <CardTitle className="text-lg">Import from Excel</CardTitle>
            <CardDescription>Upload an .xlsx file to bulk-add {type}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-3 items-center">
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFile}
            className="hidden"
            id={`excel-upload-${type}`}
          />
          <Button variant="outline" onClick={() => fileRef.current?.click()}>
            <Upload className="mr-2 h-4 w-4" /> Choose File
          </Button>
          <Button variant="ghost" size="sm" onClick={downloadTemplate}>
            <Download className="mr-2 h-4 w-4" /> Download Template
          </Button>
        </div>

        {error && (
          <div className="flex items-start gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-md">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {preview.length > 0 && (
          <>
            <p className="text-sm text-muted-foreground">Preview (first {Math.min(preview.length, 10)} rows):</p>
            <div className="overflow-auto max-h-64 border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    {headers.map(h => <TableHead key={h}>{h}</TableHead>)}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {preview.map((row, i) => (
                    <TableRow key={i}>
                      {headers.map(h => <TableCell key={h}>{String(row[h] ?? '')}</TableCell>)}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <Button onClick={handleImport} disabled={importing} className="gradient-primary text-primary-foreground">
              <Check className="mr-2 h-4 w-4" />
              {importing ? 'Importing...' : `Import ${(window as any).__excelImportData?.length ?? 0} rows`}
            </Button>
          </>
        )}

        <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-md space-y-1">
          <p className="font-medium">Required Excel columns for {type}:</p>
          {type === 'products' ? (
            <ul className="list-disc list-inside space-y-0.5">
              <li><strong>product_name</strong> — Product name (text)</li>
              <li><strong>category</strong> — e.g. Electronics, Fashion, FMCG</li>
              <li><strong>price</strong> — Selling price (number)</li>
              <li><strong>cost</strong> — Manufacturing/buying cost (number)</li>
              <li><strong>units_sold</strong> — Total units sold (integer)</li>
              <li><strong>marketing_spend</strong> — Marketing budget (number)</li>
              <li><strong>rating</strong> — Customer rating 1-5 (decimal, optional)</li>
              <li><strong>region</strong> — e.g. North, South, East, West, Pan-India</li>
            </ul>
          ) : (
            <ul className="list-disc list-inside space-y-0.5">
              <li><strong>month</strong> — Month name (e.g. Jan, Feb, Mar...)</li>
              <li><strong>revenue</strong> — Revenue amount in ₹ (number)</li>
            </ul>
          )}
          <p className="mt-2">💡 Click "Download Template" to get a pre-formatted Excel file.</p>
        </div>
      </CardContent>
    </Card>
  );
}
