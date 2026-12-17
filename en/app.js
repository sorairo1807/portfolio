'use strict';

const emailAddress = 'kkawanabe@srir.jp';
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.getElementById('main-nav');

function closeNavigation() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  navigation.classList.remove('is-open');
  document.body.classList.remove('menu-open');
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  navigation.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open', open);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNavigation));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    closeNavigation();
    menuButton.focus();
  }
});
window.matchMedia('(min-width: 741px)').addEventListener('change', event => {
  if (event.matches) closeNavigation();
});

const demoCaptions = {
  welcome: 'A warm welcome, written naturally in Japanese.',
  explore: 'A useful menu that makes the next step feel simple.',
  followup: 'Helpful follow-ups that keep your brand in the conversation.'
};
function selectDemo(state) {
  if (!Object.hasOwn(demoCaptions, state)) return;
  Object.keys(demoCaptions).forEach(name => {
    const panel = document.getElementById('demo-' + name);
    panel.hidden = name !== state;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', 'tab-' + name);
    const tab = document.getElementById('tab-' + name);
    tab.setAttribute('aria-selected', String(name === state));
    tab.tabIndex = name === state ? 0 : -1;
  });
  document.getElementById('demo-caption').textContent = demoCaptions[state];
}
document.querySelectorAll('[data-demo]').forEach(button => {
  button.addEventListener('click', () => selectDemo(button.dataset.demo));
});
selectDemo('welcome');

const industries = {
  ecommerce: {
    label: 'FOR BRANDS WITH A STORY',
    heading: 'Make the first order the start of a relationship.',
    description: 'Introduce your brand, help customers find the right product, and give them a reason to return to your store.',
    items: ['Brand stories and product introductions', 'New releases and relevant offers', 'Useful follow-up content']
  },
  beauty: {
    label: 'FOR BRANDS THAT CARE',
    heading: 'Help customers find their everyday favorites.',
    description: 'Bring your product story to life in Japanese, with useful information that makes your range easier to explore.',
    items: ['Product information and usage tips', 'Brand stories and product selection guidance', 'New and limited-edition product announcements']
  },
  education: {
    label: 'FOR KNOWLEDGE WORTH SHARING',
    heading: 'Turn curiosity into a clear learning journey.',
    description: 'Help prospective learners understand your course and take the next step at the right time.',
    items: ['Introductory resources and course information', 'Webinar and consultation invitations', 'Helpful follow-up content for learners']
  },
  saas: {
    label: 'FOR PRODUCTS WITH POSSIBILITY',
    heading: 'Make your first impression a useful one.',
    description: 'Give Japanese users a clear introduction to your product and show them how it fits into their work or everyday life.',
    items: ['Product onboarding and how-to content', 'Guidance toward a trial or paid plan', 'New feature introductions and usage tips']
  },
  travel: {
    label: 'FOR EXPERIENCES WORTH THE JOURNEY',
    heading: 'Connect with Japanese travelers before they arrive.',
    description: 'Help travelers explore your destination, property, or experience with useful information in Japanese.',
    items: ['Destination and service introductions', 'Clear links to your booking pages', 'Useful information before and after a trip']
  }
};
function selectIndustry(key) {
  const data = industries[key];
  if (!data) return;
  document.getElementById('industry-label').textContent = data.label;
  document.getElementById('industry-heading').textContent = data.heading;
  document.getElementById('industry-description').textContent = data.description;
  const list = document.getElementById('industry-list');
  list.replaceChildren(...data.items.map(text => {
    const item = document.createElement('li');
    item.textContent = text;
    return item;
  }));
  document.getElementById('industry-panel').setAttribute('aria-labelledby', 'industry-' + key);
  document.querySelectorAll('[data-industry]').forEach(tab => {
    const active = tab.dataset.industry === key;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });
}
document.querySelectorAll('[data-industry]').forEach(button => {
  button.addEventListener('click', () => selectIndustry(button.dataset.industry));
});

function selectPricing(category) {
  ['setup', 'monthly'].forEach(key => {
    const active = key === category;
    document.getElementById('pricing-' + key).hidden = !active;
    const tab = document.getElementById('pricing-' + key + '-tab');
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  document.getElementById('pricing-category-note').textContent = category === 'setup'
    ? 'Monthly support is optional. Message quantities, menu designs, and automation rules are agreed in your project scope.'
    : 'Questions may be submitted anytime. Expected reply times and the scope of each account change are confirmed before your contract begins.';
}
document.querySelectorAll('[data-pricing]').forEach(button => {
  button.addEventListener('click', () => selectPricing(button.dataset.pricing));
});

document.querySelectorAll('[role="tablist"]').forEach(tablist => {
  tablist.addEventListener('keydown', event => {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    let next = current;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % tabs.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (current - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    tabs[next].focus();
    tabs[next].click();
  });
});
const narrowScreen = window.matchMedia('(max-width: 740px)');
function updateTabOrientation() {
  document.querySelector('.industry-tabs').setAttribute('aria-orientation', narrowScreen.matches ? 'horizontal' : 'vertical');
}
narrowScreen.addEventListener('change', updateTabOrientation);
updateTabOrientation();

document.querySelectorAll('[data-plan]').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById('contact-plan').value = link.dataset.plan;
    document.getElementById('form-status').replaceChildren();
  });
});

let toastTimeout;
function notify(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('visible'), 3500);
}
document.getElementById('copy-email').addEventListener('click', async () => {
  try {
    if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(emailAddress);
    notify('Email address copied.');
  } catch {
    const address = document.querySelector('.contact-email');
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    notify('Email selected. Use your device’s Copy command.');
  }
});

document.getElementById('inquiry-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const value = field => String(data.get(field) || '').trim();
  const subject = 'LINE project inquiry: ' + value('plan');
  const body = [
    'Hi Kota,',
    '',
    'I would like to discuss a LINE project for Japan.',
    '',
    'Name: ' + value('name'),
    'Email: ' + value('email'),
    'Website: ' + (value('website') || 'Not provided'),
    'Interested in: ' + value('plan'),
    '',
    'Project goals:',
    value('goal'),
    '',
    'Thank you,',
    value('name')
  ].join('\n');
  const draftUrl = 'mailto:' + emailAddress + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  const status = document.getElementById('form-status');
  document.getElementById('draft-recipient').textContent = emailAddress;
  document.getElementById('draft-preview').value = 'To: ' + emailAddress + '\nSubject: ' + subject + '\n\n' + body;
  document.getElementById('retry-draft').href = draftUrl;
  document.getElementById('draft-fallback').hidden = false;
  document.getElementById('draft-copy-status').textContent = '';
  status.textContent = 'If your email app did not open, use the copy option below. Nothing has been sent yet.';
  try {
    window.location.assign(draftUrl);
  } catch {
    // A browser without a mail handler can still use the prepared message below.
  }
});

document.getElementById('copy-draft').addEventListener('click', async () => {
  const preview = document.getElementById('draft-preview');
  const status = document.getElementById('draft-copy-status');
  try {
    if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(preview.value);
    status.textContent = 'Email details copied. Paste them into your email app, then review and send.';
  } catch {
    preview.focus();
    preview.select();
    status.textContent = 'Email details selected. Use your device’s Copy command, then paste them into your email app.';
  }
});
