"use client";

import { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface RepPerformance {
    repName: string;
    leads: number;
    calls: number;
    wins: number;
    losses: number;
    revenue: number;
    leadConv: number; // ratio
    callConv: number; // ratio
}

type SortField = keyof RepPerformance;

export function SalesRepTable({ data }: { data: RepPerformance[] }) {
    const [sortField, setSortField] = useState<SortField>('wins');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('desc');
        }
    };

    const sortedData = [...data].sort((a, b) => {
        const aValue = a[sortField];
        const bValue = b[sortField];

        if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
        return 0;
    });

    const SortIcon = ({ field }: { field: SortField }) => {
        if (sortField !== field) return <div className="w-4 h-4 ml-1 opacity-0 group-hover:opacity-50 inline-block" />;
        return sortDirection === 'asc'
            ? <ChevronUp className="w-4 h-4 ml-1 inline-block" />
            : <ChevronDown className="w-4 h-4 ml-1 inline-block" />;
    };

    const Th = ({ field, children, align = 'left' }: { field: SortField, children: React.ReactNode, align?: 'left' | 'right' }) => (
        <th
            className={`px-6 py-3 text-${align} text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer group hover:bg-gray-50 transition-colors`}
            onClick={() => handleSort(field)}
        >
            <div className={`flex items-center ${align === 'right' ? 'justify-end' : 'justify-start'}`}>
                {children}
                <SortIcon field={field} />
            </div>
        </th>
    );

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900">Sales Rep Performance</h3>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <Th field="repName">Sales Rep</Th>
                            <Th field="leads" align="right">Leads</Th>
                            <Th field="calls" align="right">Calls</Th>
                            <Th field="wins" align="right">Wins</Th>
                            <Th field="losses" align="right">Losses</Th>
                            <Th field="leadConv" align="right">Lead Conv.</Th>
                            <Th field="callConv" align="right">Call Conv.</Th>
                            <Th field="revenue" align="right">Revenue</Th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200 text-sm">
                        {sortedData.map((rep) => (
                            <tr key={rep.repName} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{rep.repName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-gray-500">{rep.leads}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-gray-500">{rep.calls}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-green-600">{rep.wins}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-gray-400">{rep.losses}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-gray-700">{(rep.leadConv * 100).toFixed(1)}%</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-gray-700">{(rep.callConv * 100).toFixed(1)}%</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-gray-900">
                                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(rep.revenue)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {data.length === 0 && (
                <div className="p-8 text-center text-gray-500">No data available for current filters</div>
            )}
        </div>
    );
}
