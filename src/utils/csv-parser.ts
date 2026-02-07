import Papa from 'papaparse';

export interface SalesEvent {
    date: Date;
    event: 'New Lead' | 'Sales Call' | 'Contract Won' | 'Contract Lost';
    salesRep: string;
    source: string;
    totalValue: number;
}

const GOOGLE_SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vS9BxUM6W891K1jsnTsokTzt-h2vehBbJ2bhrfgSlea2EajgU9IfBRD5ZxDcEFVbJZTBWYlY-KwgtxC/pub?output=csv';

export async function fetchSalesData(): Promise<SalesEvent[]> {
    try {
        const response = await fetch(GOOGLE_SHEET_CSV_URL);
        if (!response.ok) {
            throw new Error(`Failed to fetch CSV: ${response.statusText}`);
        }
        const csvText = await response.text();

        return new Promise((resolve, reject) => {
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    const parsedData: SalesEvent[] = [];

                    // Expected headers in the CSV based on inspection/docs:
                    // "Date", "Event", "Sales Rep", "Source", "Total Value"
                    // We need to map them carefully.

                    results.data.forEach((row: any) => {
                        // Strict validation and type guarding
                        const dateStr = row['Date'];
                        const eventStr = row['Event'];
                        const salesRep = row['Sales Rep'];
                        const source = row['Source'];
                        const valueStr = row['Total Value'];

                        if (!dateStr || !eventStr) return; // Skip invalid rows

                        let eventType: SalesEvent['event'] | null = null;
                        if (eventStr === 'New Lead') eventType = 'New Lead';
                        else if (eventStr === 'Sales Call') eventType = 'Sales Call';
                        else if (eventStr === 'Contract Won') eventType = 'Contract Won';
                        else if (eventStr === 'Contract Lost') eventType = 'Contract Lost';

                        if (!eventType) return; // Skip unknown events

                        // Parse Date - assuming widely supported format or ISO. 
                        // If format is specific (e.g. DD/MM/YYYY), might need customized parsing.
                        // For now, try standard Date constructor.
                        const date = new Date(dateStr);
                        if (isNaN(date.getTime())) return;

                        // Parse Value - remove currency symbols if present
                        let totalValue = 0;
                        if (valueStr) {
                            const cleanValue = String(valueStr).replace(/[^0-9.-]+/g, "");
                            totalValue = parseFloat(cleanValue) || 0;
                        }

                        parsedData.push({
                            date,
                            event: eventType,
                            salesRep: salesRep || 'Unknown',
                            source: source || 'Unknown',
                            totalValue
                        });
                    });

                    resolve(parsedData);
                },
                error: (error: any) => {
                    reject(error);
                }
            });
        });

    } catch (error) {
        console.error("Error fetching or parsing sales data:", error);
        return [];
    }
}
