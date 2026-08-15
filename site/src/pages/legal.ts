import { h } from '../lib/dom'
import type { Page, RouterContext } from '../lib/router'
import { DRAFT_NOTE, docPage, section } from './doc'

export function termsPage(_ctx: RouterContext): Page {
  return docPage({
    kicker: 'The paperwork',
    title: ['Terms of ', h('em', null, 'service.')],
    deck: 'The agreement between you and Digital Intimacy, written to be read. The short version: be an adult, spend only what you deposit, own what you unlock, and treat the people on screen as the professionals they are.',
    titleTag: 'Digital Intimacy — terms of service',
    note: DRAFT_NOTE,
    sections: [
      section('1 · Who may enter',
        h('p', null, 'You must be at least eighteen years old and of legal age to view adult material where you are. Where the law requires age verification, access requires passing it with our accredited provider. We serve the jurisdictions we can serve lawfully, and we decline the rest — a review of where you are connecting from happens on every visit.'),
      ),
      section('2 · The wallet',
        h('p', null, 'Digital Intimacy sells no subscriptions. You deposit into a prepaid wallet — typically $20 — and spend it in small, stated amounts on individual unlocks. Specifically:'),
        h('ul', null,
          h('li', null, 'Nothing recurs. There is no auto-top-up, no renewal, and no negative balance.'),
          h('li', null, 'Every price is shown before you commit to it, with the content’s category tags.'),
          h('li', null, 'Your unspent balance remains yours. You may request a refund of any unused balance at any time via billing support.'),
          h('li', null, 'Unlocked content stays unlocked to your account. Returning to it costs nothing.'),
        ),
      ),
      section('3 · Conduct',
        h('p', null, 'Viewers send text; viewers never send media — the platform has no mechanism for it. Attempting to identify, contact, or locate a performer outside the platform ends the account. Recording, capturing, or redistributing content ends the account and may end in court; every stream is forensically marked.'),
      ),
      section('4 · Content and creators',
        h('p', null, 'All content is produced by verified adult performers and reviewed by a person before publication. Creators retain ownership of their work and license it to the platform for distribution. Creator terms, including the 80% revenue share, are described plainly on the ', h('a', { href: '#/creators' }, 'creators page'), ' and in the creator agreement.'),
      ),
      section('5 · Termination and disputes',
        h('p', null, 'You may close your account at any time; an unused wallet balance is refunded to the original payment method. If a charge looks wrong, write to ', h('a', { href: '#/billing' }, 'billing support'), ' first — a human answers within one business day, and most disputes end there.'),
      ),
      section('6 · The boring but binding parts',
        h('p', null, '[Placeholder — governing law, arbitration, severability, and modification clauses to be completed by counsel before launch. Nothing in this section will contradict the plain-language commitments above; where a conflict appears, the plainer sentence wins.]'),
      ),
    ],
  })
}

export function privacyPage(_ctx: RouterContext): Page {
  return docPage({
    kicker: 'The paperwork',
    title: ['Privacy, as ', h('em', null, 'architecture.')],
    deck: 'In this category, privacy is not a policy that promises restraint. It is a structure that makes indiscretion impossible. This page describes the structure.',
    titleTag: 'Digital Intimacy — privacy policy',
    note: DRAFT_NOTE,
    sections: [
      section('What we hold',
        h('ul', null,
          h('li', null, h('strong', null, 'Account'), ' — an email address, a screen name, a password hash.'),
          h('li', null, h('strong', null, 'Wallet'), ' — your balance, deposits, and unlocks, kept as an auditable ledger.'),
          h('li', null, h('strong', null, 'Entitlements'), ' — which nodes your account owns, so that owned content stays free to revisit.'),
        ),
      ),
      section('What we refuse to hold',
        h('ul', null,
          h('li', null, h('strong', null, 'Your identity documents.'), ' Where age verification is required, an accredited provider performs it. We receive a pass and an expiry — never the document, never a biometric template.'),
          h('li', null, h('strong', null, 'Your card number.'), ' Payments are tokenised at the processor. Our systems see the token.'),
          h('li', null, h('strong', null, 'Your viewing habits, for sale.'), ' No advertising trackers, no data brokers, no “partners.” The business is the wallet, not the surveillance.'),
        ),
      ),
      section('The double-blind',
        h('p', null, 'Viewers see performers’ stage names. Performers see viewers’ screen names. The mapping to legal identity exists only inside restricted record-keeping and payment systems that neither side of the platform can query. Support staff cannot bridge it either; the tooling does not permit it.'),
      ),
      section('On your statement',
        h('p', null, 'Charges appear as ', h('strong', null, 'DGTLNTMCY'), ' — deliberately terse, deliberately consistent. Discreet, but never confusing: search it and you arrive at ', h('a', { href: '#/billing' }, 'billing support'), ', where a human explains any line item.'),
      ),
      section('Retention and your rights',
        h('p', null, 'Account data lives while the account does, then briefly for what law and accounting require, then not at all. You may request export or deletion at any time; deletion honours the legal retention carve-outs and nothing more. [Placeholder — regional rights notices (GDPR, CCPA/CPRA, and state analogues) to be completed by counsel.]'),
        h('div', { class: 'contact-card' },
          h('span', { class: 'mono-label' }, 'Privacy desk'),
          h('a', { href: 'mailto:privacy@digitalintimacy.com' }, 'privacy@digitalintimacy.com'),
        ),
      ),
    ],
  })
}

export function compliancePage(_ctx: RouterContext): Page {
  return docPage({
    kicker: 'The paperwork',
    title: ['18 U.S.C. § 2257 ', h('em', null, 'notice.')],
    deck: 'Record-keeping is the spine of a lawful adult platform. This is the required notice, and a description of how seriously we take what stands behind it.',
    titleTag: 'Digital Intimacy — 2257 notice',
    note: 'Pre-launch. This demonstration site contains no actual depictions of any person — every visual is procedural. The notice below takes effect for the live service, with the custodian block completed before any content publishes.',
    sections: [
      section('The notice',
        h('p', null, 'All performers appearing in any visual depiction of actual or simulated sexually explicit conduct on this service were at least eighteen (18) years of age at the time of production. Records required pursuant to 18 U.S.C. § 2257 and 28 C.F.R. Part 75 are kept by the Custodian of Records:'),
        h('p', null, h('strong', null, '[Custodian of Records — name and street address to be designated before launch and maintained here thereafter.]')),
      ),
      section('What stands behind it',
        h('ul', null,
          h('li', null, 'A performer record reaches “verified” only with a government ID authenticated by an accredited provider, a passed liveness check, signed consent, and a named human reviewer.'),
          h('li', null, 'Every upload is face-matched against the enrolled performer before publication; a person approves every publish. There is no expedited lane, for anyone.'),
          h('li', null, 'Imported back-catalogue work carries a declared production date, checked against the performer’s verified date of birth. Underage-at-production is a hard stop no override can pass.'),
          h('li', null, 'Records live in restricted storage with their own audit trail, sealed off from the systems that serve content.'),
        ),
      ),
    ],
  })
}

export function dmcaPage(_ctx: RouterContext): Page {
  return docPage({
    kicker: 'The paperwork',
    title: ['Removal, ', h('em', null, 'quickly.')],
    deck: 'Two doors, both watched. One for rights holders. One — faster, deliberately — for anyone who appears in content and wants it gone.',
    titleTag: 'Digital Intimacy — content removal & DMCA',
    note: DRAFT_NOTE,
    sections: [
      section('If you appear in content',
        h('p', null, 'A request from a person depicted in intimate imagery runs on a ', h('strong', null, '48-hour clock that does not observe weekends or holidays'), '. Write to the address below; you will receive a ticket reference immediately. Removal includes a search for identical copies across the platform — taking down one upload of it is not the job; taking it down is.'),
        h('p', null, 'You will be told the outcome, on the clock, at the address you wrote from. No account required, no form maze, no request to “verify your interest” before the timer starts.'),
        h('div', { class: 'contact-card' },
          h('span', { class: 'mono-label' }, 'Depicted-person removals · 48h'),
          h('a', { href: 'mailto:removals@digitalintimacy.com' }, 'removals@digitalintimacy.com'),
        ),
      ),
      section('If you hold rights',
        h('p', null, 'DMCA notices go to our designated agent below and should include: identification of the work, the location of the allegedly infringing material, your contact information, a good-faith statement, a statement of accuracy under penalty of perjury, and a signature. Counter-notices follow the statute. Repeat infringers lose their accounts.'),
        h('p', null, h('strong', null, '[Designated DMCA agent — name and registration with the Copyright Office to be completed before launch.]')),
        h('div', { class: 'contact-card' },
          h('span', { class: 'mono-label' }, 'Rights holders · DMCA'),
          h('a', { href: 'mailto:dmca@digitalintimacy.com' }, 'dmca@digitalintimacy.com'),
        ),
      ),
      section('What removal means here',
        h('p', null, 'Removed means unpublished everywhere, the copies found and unpublished with it, and the request logged so it stays removed. Where law requires preservation for report, material is quarantined in isolated storage rather than deleted — sealed, access-logged, and outside every routine system.'),
      ),
    ],
  })
}

export function billingPage(_ctx: RouterContext): Page {
  return docPage({
    kicker: 'The paperwork',
    title: ['Billing ', h('em', null, 'support.')],
    deck: 'A prepaid wallet, prices on every door, and a person who answers. If any line on your statement is unclear, start here — we are faster than your bank, and considerably nicer.',
    titleTag: 'Digital Intimacy — billing support',
    sections: [
      section('The desk',
        h('div', { class: 'contact-card' },
          h('span', { class: 'mono-label' }, 'Billing · answered within one business day'),
          h('a', { href: 'mailto:billing@digitalintimacy.com' }, 'billing@digitalintimacy.com'),
        ),
        h('p', { style: 'margin-top: 1rem;' }, 'Include the statement date and the amount. You never need to send a card number — we can see our side of the ledger, and that is enough to find you.'),
      ),
      section('What a charge looks like',
        h('p', null, 'Every charge from us reads ', h('strong', null, 'DGTLNTMCY'), ' and corresponds to a wallet deposit you initiated. We never bill on a schedule. ', h('strong', null, 'If a recurring charge carries our descriptor, it is not ours'), ' — write to us immediately and we will help you run it down.'),
      ),
      section('Refunds',
        h('ul', null,
          h('li', null, h('strong', null, 'Unused wallet balance'), ' — refundable to the original payment method, any time, no reason required.'),
          h('li', null, h('strong', null, 'Unlocks'), ' — reviewed case by case by a person. Tags and prices are shown before every purchase, so “not as described” is rare; when it is true, we refund it.'),
          h('li', null, h('strong', null, 'Mistakes'), ' — a double-tap, a shared device, a wrong door — talk to us. The wallet is small money by design, and we would rather keep the reader than the dollar.'),
        ),
      ),
    ],
  })
}
