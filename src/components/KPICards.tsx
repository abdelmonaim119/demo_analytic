import { ArrowUp, ArrowDown, DollarSign, Users, Phone, Award, Ban } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface KPIProps {
    totalLeads: number;
    totalCalls: number;
    totalWins: number;
    totalLosses: number;
    totalRevenue: number;
    leadConversionRate: number;
    callConversionRate: number;
}

const KPICard = ({ title, value, icon: Icon, subtext, className }: { title: string, value: string | number, icon: any, subtext?: string, className?: string }) => (
    <div className={cn("bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col", className)}>
        <div className="flex items-center justify-between mb-4">
            <span className="text-gray-500 text-sm font-medium">{title}</span>
            <div className="p-2 bg-gray-50 rounded-lg">
                <Icon className="w-5 h-5 text-gray-700" />
            </div>
        </div>
        <div className="text-2xl font-bold text-gray-900">{value}</div>
        {subtext && <div className="text-sm text-gray-500 mt-1">{subtext}</div>}
    </div>
);

export function KPICards({ metrics }: { metrics: KPIProps }) {
    const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
    const formatPercent = (val: number) => `${(val * 100).toFixed(1)}%`;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <KPICard
                title="Total Revenue"
                value={formatCurrency(metrics.totalRevenue)}
                icon={DollarSign}
                className="border-l-4 border-l-emerald-500"
            />
            <KPICard
                title="Conversion (Lead → Win)"
                value={formatPercent(metrics.leadConversionRate)}
                icon={ArrowUp}
                subtext={`${metrics.totalWins} wins / ${metrics.totalLeads} leads`}
            />
            <KPICard
                title="Conversion (Call → Win)"
                value={formatPercent(metrics.callConversionRate)}
                icon={Phone}
                subtext={`${metrics.totalWins} wins / ${metrics.totalCalls} calls`}
            />
            <KPICard
                title="Total Leads"
                value={metrics.totalLeads}
                icon={Users}
            />
        </div>
    );
}
