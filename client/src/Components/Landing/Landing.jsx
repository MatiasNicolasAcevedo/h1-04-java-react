import Demo from "./Demo";
import Faq from "./Faq";
import FooterLanding from "./FooterLanding";
import Hero from "./Hero";
import Justina from "./Justina";
import Roles from "./Roles";
import SiteHeader from "./SiteHeader";

const Landing = () => (
  <div className='bg-white'>
    <SiteHeader />
    <main id='contenido'>
      <Hero />
      <Roles />
      <Demo />
      <Justina />
      <Faq />
    </main>
    <FooterLanding />
  </div>
);

export default Landing;
