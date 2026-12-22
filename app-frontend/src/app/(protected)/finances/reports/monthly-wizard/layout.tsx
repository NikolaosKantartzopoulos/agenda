import FinancesInsightsNav from '../../_components/FinancesInsightsNav';

export default function MonthlyWizardLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <FinancesInsightsNav />
            {children}
        </>
    );
}
