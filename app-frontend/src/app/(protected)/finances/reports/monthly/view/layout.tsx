import FinancesInsightsNav from '../../../_components/FinancesInsightsNav';

export default function MonthlyReportViewLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <FinancesInsightsNav />
            {children}
        </>
    );
}
