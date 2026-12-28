import ServiceCatalogPage from '../components/ServiceCatalogPage';
import { HOME_CATEGORIES, HOME_SERVICES } from '../data/services';

export default function HomeCleaning({ hideNavbar = false }) {
  return (
    <ServiceCatalogPage
      hideNavbar={hideNavbar}
      eyebrow="VELA HOME CARE"
      title="Home Deep Cleaning"
      tagline="Room-by-room dusting, machine floor scrubbing, and complete home sanitization for furnished or move-in spaces."
      categories={HOME_CATEGORIES}
      services={HOME_SERVICES}
      storageKey="vc_home_cart"
      pagePath="/home-cleaning"
      customerReturnPath="/customer/home-cleaning"
      emptyCartNote="Add home cleaning packages or room services to build your booking."
      memberNote="Get flat 10% off on every home cleaning package in your cart."
    />
  );
}
