import { notFound } from 'next/navigation';

/** An unknown path still gets the localized 404 inside the site's layout. */
const UnknownPage = () => notFound();

export default UnknownPage;
