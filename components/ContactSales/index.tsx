'use client';
import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';

/** Frontend preview only: contact data never leaves this component. */
export function ContactSales() {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  useEffect(() => {
    if (submitted) status.current?.focus();
  }, [submitted]);

  function show() {
    dialog.current?.showModal();
    setOpen(true);
    nameInput.current?.focus();
  }

  function afterClose() {
    setOpen(false);
    setSubmitted(false);
    form.current?.reset();
    trigger.current?.focus();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    // Deliberately no API, email, analytics, or browser-storage write.
    event.currentTarget.reset();
    setSubmitted(true);
  }

  return <div className="contact-sales">
    <button ref={trigger} type="button" className="contact-sales-button" onClick={show} aria-haspopup="dialog">
      Kontaktovat obchodníka
    </button>
    <dialog ref={dialog} className="contact-dialog" aria-labelledby={`${id}-title`} aria-describedby={`${id}-intro`}
      onClose={afterClose} onCancel={event => { event.preventDefault(); dialog.current?.close(); }}>
      <button type="button" className="contact-close" aria-label="Zavřít kontaktní formulář" onClick={() => dialog.current?.close()}>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="m5 5 14 14M19 5 5 19" stroke="currentColor" strokeWidth="2"/></svg>
      </button>
      <p className="eyebrow">VAŠE PŘEDSTAVA. DALŠÍ KROK.</p>
      <h2 id={`${id}-title`}>Kontaktovat obchodníka</h2>
      <p id={`${id}-intro`} className="contact-intro">Máte zájem o vybranou kombinaci? Vyplňte kontaktní údaje a PSČ stavby.</p>
      <p className="contact-demo">Ukázkový formulář — údaje se zatím nikam neodesílají ani neukládají.</p>
      {submitted ? <div ref={status} className="contact-result" role="status" tabIndex={-1}>
        <h3>Formulář je vyplněný správně</h3>
        <p>V této ukázce nebyla poptávka odeslána. Zadané kontaktní údaje jsme vymazali.</p>
        <button type="button" className="contact-sales-button" onClick={() => dialog.current?.close()}>Zavřít formulář</button>
      </div> : <form ref={form} onSubmit={submit}>
        <p className="contact-required">Všechna pole označená * jsou povinná.</p>
        <label className="contact-field" htmlFor={`${id}-name`}>Jméno a příjmení *
          <input ref={nameInput} id={`${id}-name`} name="fullName" autoComplete="name" required maxLength={120} pattern=".*\S.*" />
        </label>
        <label className="contact-field" htmlFor={`${id}-postcode`}>PSČ stavby *
          <input id={`${id}-postcode`} name="postalCode" autoComplete="postal-code" inputMode="numeric" required pattern="[0-9]{3} ?[0-9]{2}" maxLength={6} title="PSČ ve formátu 12345 nebo 123 45" />
        </label>
        <label className="contact-field" htmlFor={`${id}-phone`}>Telefonní číslo *
          <input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" required pattern="[+]?[0-9](?: ?[0-9]){8,14}" maxLength={30} title="Zadejte telefonní číslo, například +420 777 123 456" />
        </label>
        <label className="contact-field" htmlFor={`${id}-email`}>E-mail *
          <input id={`${id}-email`} name="email" type="email" autoComplete="email" required maxLength={254} />
        </label>
        <label className="contact-consent">
          <input name="consent" type="checkbox" required />
          <span>Souhlasím se zpracováním kontaktních údajů pro vyřízení mé poptávky. *</span>
        </label>
        <button className="contact-sales-button" type="submit">Odeslat obchodníkovi</button>
      </form>}
    </dialog>
  </div>;
}
