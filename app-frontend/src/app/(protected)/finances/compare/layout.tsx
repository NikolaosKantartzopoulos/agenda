import FinancesInsightsNav from '../_components/FinancesInsightsNav';

export default function CompareLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <FinancesInsightsNav />
            {children}
        </>
    );
}
