import { SalesEvent } from '@/utils/csv-parser';

interface FiltersProps {
    dateRange: string;
    setDateRange: (range: string) => void;
    selectedRep: string;
    setSelectedRep: (rep: string) => void;
    selectedSource: string;
    setSelectedSource: (source: string) => void;
    uniqueReps: string[];
    uniqueSources: string[];
}

export function Filters({
    dateRange, setDateRange,
    selectedRep, setSelectedRep,
    selectedSource, setSelectedSource,
    uniqueReps, uniqueSources
}: FiltersProps) {
    return (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-wrap gap-4 items-center">
            <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500 uppercase">Date Range</label>
                <select
                    className="bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                >
                    <option value="7">Last 7 Days</option>
                    <option value="30">Last 30 Days</option>
                    <option value="90">Last 90 Days</option>
                    <option value="365">Last Year</option>
                    <option value="all">Mqx (All Time)</option>
                </select>
            </div>

            <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500 uppercase">Sales Rep</label>
                <select
                    className="bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 min-w-[150px]"
                    value={selectedRep}
                    onChange={(e) => setSelectedRep(e.target.value)}
                >
                    <option value="all">All Sales Reps</option>
                    {uniqueReps.map(rep => (
                        <option key={rep} value={rep}>{rep}</option>
                    ))}
                </select>
            </div>

            <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500 uppercase">Source</label>
                <select
                    className="bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 min-w-[150px]"
                    value={selectedSource}
                    onChange={(e) => setSelectedSource(e.target.value)}
                >
                    <option value="all">All Sources</option>
                    {uniqueSources.map(source => (
                        <option key={source} value={source}>{source}</option>
                    ))}
                </select>
            </div>
        </div>
    );
}
