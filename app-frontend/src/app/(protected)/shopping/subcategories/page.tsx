import { redirect } from 'next/navigation';

/** Legacy route - shopping entries are managed under Browse. */
export default function ShoppingSubcategoriesPage() {
    redirect('/shopping/browse');
}
