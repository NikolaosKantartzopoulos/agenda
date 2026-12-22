import TransactionsSubnav from './_components/TransactionsSubnav';

export default function TransactionsLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <TransactionsSubnav />
            {children}
        </>
    );
}
