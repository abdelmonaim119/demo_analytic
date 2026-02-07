"use client";

import { useEffect, useState, useMemo } from 'react';
import { fetchSalesData, SalesEvent } from '../utils/csv-parser';
import { KPICards } from './KPICards';
import { Filters } from './Filters';
import { TimeSeriesChart } from './TimeSeriesChart';
import { BreakdownCharts } from './BreakdownCharts';
import { SalesRepTable } from './SalesRepTable';
import { Loader2 } from 'lucide-react';
import { subDays, isAfter, startOfDay, format, parseISO } from 'date-fns';

export default function Dashboard() {
    const [data, setData] = useState<SalesEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filters State
    const [dateRange, setDateRange] = useState('30');
    const [selectedRep, setSelectedRep] = useState('all');
    const [selectedSource, setSelectedSource] = useState('all');

    useEffect(() => {
        async function loadData() {
            try {
                const events = await fetchSalesData();
                setData(events);
            } catch (err) {
                setError("Failed to load data. Please check your connection.");
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    // Derived Data & Filtering
    const filteredData = useMemo(() => {
        const today = startOfDay(new Date());
        let cutoffDate: Date | null = null;

        if (dateRange !== 'all') {
            const days = parseInt(dateRange);
            // Assuming dataset might be future dated or strictly historical? 
            // User requirement: "Last 30 days". 
            // We'll use subDays from Today.
            cutoffDate = subDays(today, days);
        }

        return data.filter(item => {
            // Date Filter
            if (cutoffDate && !isAfter(item.date, cutoffDate)) {
                return false;
            }
            // Rep Filter
            if (selectedRep !== 'all' && item.salesRep !== selectedRep) {
                return false;
            }
            // Source Filter
            if (selectedSource !== 'all' && item.source !== selectedSource) {
                return false;
            }
            return true;
        });
    }, [data, dateRange, selectedRep, selectedSource]);

    // Unique lists for filters
    const uniqueReps = useMemo(() => Array.from(new Set(data.map(d => d.salesRep))).sort(), [data]);
    const uniqueSources = useMemo(() => Array.from(new Set(data.filter(d => d.source).map(d => d.source))).sort(), [data]);

    // Metrics Calculation
    const metrics = useMemo(() => {
        let leads = 0;
        let calls = 0;
        let wins = 0;
        let losses = 0;
        let revenue = 0;

        filteredData.forEach(d => {
            if (d.event === 'New Lead') leads++;
            else if (d.event === 'Sales Call') calls++;
            else if (d.event === 'Contract Won') {
                wins++;
                revenue += d.totalValue;
                // Check if value is per event - yes, "Total Value" column.
            }
            else if (d.event === 'Contract Lost') losses++;
        });

        return {
            totalLeads: leads,
            totalCalls: calls,
            totalWins: wins,
            totalLosses: losses,
            totalRevenue: revenue,
            leadConversionRate: leads > 0 ? wins / leads : 0,
            callConversionRate: calls > 0 ? wins / calls : 0
        };
    }, [filteredData]);

    // Time Series Data Preparation
    const timeSeriesData = useMemo(() => {
        // Map data by Date string (YYYY-MM-DD)
        const map = new Map<string, { dateObj: Date, leads: number, calls: number, wins: number }>();

        filteredData.forEach(d => {
            const dateKey = format(d.date, 'yyyy-MM-dd');
            if (!map.has(dateKey)) {
                map.set(dateKey, { dateObj: d.date, leads: 0, calls: 0, wins: 0 });
            }
            const entry = map.get(dateKey)!;

            if (d.event === 'New Lead') entry.leads++;
            if (d.event === 'Sales Call') entry.calls++;
            if (d.event === 'Contract Won') entry.wins++;
        });

        return Array.from(map.values())
            .map(entry => ({
                dateStr: format(entry.dateObj, 'MMM d'),
                dateObj: entry.dateObj,
                leads: entry.leads,
                calls: entry.calls,
                wins: entry.wins
            }))
            .sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());

    }, [filteredData]);

    // Breakdown Data
    const leadsBySource = useMemo(() => {
        const counts: Record<string, number> = {};
        filteredData.filter(d => d.event === 'New Lead').forEach(d => {
            counts[d.source] = (counts[d.source] || 0) + 1;
        });
        return Object.entries(counts)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);
    }, [filteredData]);

    const winsBySource = useMemo(() => {
        const counts: Record<string, number> = {};
        filteredData.filter(d => d.event === 'Contract Won').forEach(d => {
            counts[d.source] = (counts[d.source] || 0) + 1;
        });
        return Object.entries(counts)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);
    }, [filteredData]);

    // Rep Performance Data
    const repPerformanceData = useMemo(() => {
        const reps: Record<string, { leads: number, calls: number, wins: number, losses: number, revenue: number }> = {};

        // We need to aggregate based on Filtered Data? 
        // Requirement says "Group all funnel metrics by the Sales Rep column... respect date range and filters".
        // If I filter by Sales Rep "John", then the table only shows "John"? 
        // Usually yes. If I filter by Source "Web", then table shows reps performance for that source.

        filteredData.forEach(d => {
            if (!reps[d.salesRep]) {
                reps[d.salesRep] = { leads: 0, calls: 0, wins: 0, losses: 0, revenue: 0 };
            }
            const r = reps[d.salesRep];
            if (d.event === 'New Lead') r.leads++;
            if (d.event === 'Sales Call') r.calls++;
            if (d.event === 'Contract Won') {
                r.wins++;
                r.revenue += d.totalValue;
            }
            if (d.event === 'Contract Lost') r.losses++;
        });

        return Object.entries(reps).map(([repName, stats]) => ({
            repName,
            ...stats,
            leadConv: stats.leads > 0 ? stats.wins / stats.leads : 0,
            callConv: stats.calls > 0 ? stats.wins / stats.calls : 0
        }));

    }, [filteredData]);


    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    <span className="text-gray-500 font-medium">Loading sales data...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 text-red-500">
                {error}
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
            <div className="max-w-7xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Sales Funnel Dashboard</h1>
                    <p className="text-gray-500 mt-2">Track leads, calls, and revenue performance over time.</p>
                </header>

                <Filters
                    dateRange={dateRange} setDateRange={setDateRange}
                    selectedRep={selectedRep} setSelectedRep={setSelectedRep}
                    selectedSource={selectedSource} setSelectedSource={setSelectedSource}
                    uniqueReps={uniqueReps}
                    uniqueSources={uniqueSources}
                />

                <KPICards metrics={metrics} />

                <div className="mb-8">
                    <TimeSeriesChart data={timeSeriesData} />
                </div>

                <div className="mb-8">
                    <BreakdownCharts leadsBySource={leadsBySource} winsBySource={winsBySource} />
                </div>

                <div className="mb-12">
                    <SalesRepTable data={repPerformanceData} />
                </div>

                <footer className="text-center text-gray-400 text-sm pb-8">
                    Sales Funnel Dashboard &bull; Antigravity
                </footer>
            </div>
        </div>
    );
}
