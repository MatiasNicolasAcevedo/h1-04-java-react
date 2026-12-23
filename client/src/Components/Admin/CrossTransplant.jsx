import { FiExternalLink } from "react-icons/fi";
import PageHeader from "../../helpers/atoms/PageHeader";

const DOCUMENTS = [
  {
    title: "Consentimiento para el trasplante cruzado",
    text: "Solicitud de registro para completar",
    href: "https://docs.google.com/document/d/1e6rso6dJwnTw1SjUf-7SHkH8JYUXbMrm/edit?usp=sharing&ouid=104542491199901111562&rtpof=true&sd=true",
  },
  {
    title: "Ley Justina",
    text: "Texto de la ley 27.447 (PDF)",
    href: "https://www.argentina.gob.ar/sites/default/files/ley-27447.pdf",
  },
  {
    title: "Infografía sobre el trasplante cruzado",
    text: "Para compartir con pacientes y familias",
    href: "https://drive.google.com/file/d/1pVNibLTbfz3hADk3_1M8yB7jH7LXsAGI/view?usp=sharing",
  },
];

const CrossTransplant = () => (
  <section>
    <PageHeader text='Trasplante cruzado' />
    <p className='mb-5 text-gray-600'>Documentación para pacientes y familias. Cada documento se abre en otra pestaña.</p>
    <ul className='flex flex-col gap-3'>
      {DOCUMENTS.map(({ title, text, href }) => (
        <li key={href}>
          <a
            href={href}
            target='_blank'
            rel='noopener noreferrer'
            className='flex items-center gap-4 rounded-[10px] border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:border-brand'
          >
            <span className='min-w-0 flex-1'>
              <span className='block font-semibold text-gray-800'>{title}</span>
              <span className='block text-sm text-gray-600'>{text}</span>
            </span>
            <FiExternalLink className='h-5 w-5 shrink-0 text-brand' aria-hidden='true' />
          </a>
        </li>
      ))}
    </ul>
    <p className='mt-5 text-sm text-gray-600'>Enviar estos documentos por correo desde la app: próximamente.</p>
  </section>
);

export default CrossTransplant;
