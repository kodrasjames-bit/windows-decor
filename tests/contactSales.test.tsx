import { beforeAll, afterAll, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContactSales } from '@/components/ContactSales';

// jsdom does not implement the native dialog lifecycle or top-layer focus trap.
const originalShow = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal');
const originalClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close');
beforeAll(() => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable:true, value:function(this:HTMLDialogElement) { this.setAttribute('open',''); } });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable:true, value:function(this:HTMLDialogElement) { this.removeAttribute('open'); this.dispatchEvent(new Event('close')); } });
});
afterAll(() => {
  for (const [name, descriptor] of [['showModal',originalShow],['close',originalClose]] as const) {
    if (descriptor) Object.defineProperty(HTMLDialogElement.prototype,name,descriptor);
    else Reflect.deleteProperty(HTMLDialogElement.prototype,name);
  }
});

describe('Kontaktní formulář – místní ukázka', () => {
  it('otevře dialog, přesune fokus a po zavření vrátí fokus i posouvání stránky', async () => {
    const user=userEvent.setup();
    render(<ContactSales/>);
    const trigger=screen.getByRole('button',{name:'Kontaktovat obchodníka'});
    await user.click(trigger);
    expect(screen.getByRole('dialog',{name:'Kontaktovat obchodníka'})).toBeVisible();
    expect(screen.getByLabelText('Jméno a příjmení *')).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');
    await user.type(screen.getByLabelText('Jméno a příjmení *'),'Testovací jméno');
    await user.click(screen.getByRole('button',{name:'Zavřít kontaktní formulář'}));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(document.body.style.overflow).toBe('');
    await user.click(trigger);
    expect(screen.getByLabelText('Jméno a příjmení *')).toHaveValue('');
    fireEvent(screen.getByRole('dialog'),new Event('cancel',{cancelable:true}));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('odmítne chybné údaje a platný formulář pouze ověří, nikam jej neodešle ani neuloží', async () => {
    const user=userEvent.setup();
    const fetch=vi.spyOn(globalThis,'fetch');
    const storage=vi.spyOn(Storage.prototype,'setItem');
    render(<ContactSales/>);
    await user.click(screen.getByRole('button',{name:'Kontaktovat obchodníka'}));
    const name=screen.getByLabelText('Jméno a příjmení *');
    const postcode=screen.getByLabelText('PSČ stavby *');
    const phone=screen.getByLabelText('Telefonní číslo *');
    const email=screen.getByLabelText('E-mail *');
    const submit=screen.getByRole('button',{name:'Odeslat obchodníkovi'});
    await user.click(submit);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    await user.type(name,'   ');
    expect(name).toBeInvalid();
    await user.clear(name);
    await user.type(name,'Jana Testovací');
    await user.type(postcode,'12');
    await user.type(phone,'         ');
    await user.type(email,'chyba');
    expect(postcode).toBeInvalid();
    expect(phone).toBeInvalid();
    expect(email).toBeInvalid();
    await user.clear(postcode); await user.type(postcode,'123 45');
    await user.clear(phone); await user.type(phone,'+420 777 123 456');
    await user.clear(email); await user.type(email,'test@example.com');
    await user.click(submit);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    await user.click(screen.getByRole('checkbox'));
    await user.click(submit);
    expect(screen.getByRole('status')).toHaveTextContent('nebyla poptávka odeslána');
    expect(screen.getByRole('status')).toHaveFocus();
    expect(screen.queryByLabelText('E-mail *')).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
    expect(storage).not.toHaveBeenCalled();
  });
});
