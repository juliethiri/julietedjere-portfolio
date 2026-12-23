import { expect, test } from '@playwright/test';

test('the Alpodo case links the public landscape', async ({ page }) => {
  await page.goto('/case-alpodo/');
  await expect(
    page.getByRole('link', { name: /legal technology landscape/i }),
  ).toHaveAttribute('href', 'https://alpodo.com/landscape');
});

test('the Alpodo case credits its programmes', async ({ page }) => {
  await page.goto('/case-alpodo/');
  const context = page.getByRole('region', { name: 'Context' });
  await expect(context.getByRole('link', { name: 'Lawtech Scaler' }))
    .toHaveAttribute('href', 'https://alpodo.com/about');
  await expect(context.getByRole('link', { name: 'Microsoft AI Cloud Partner Programme and ISV Success' }))
    .toHaveAttribute('href', 'https://alpodo.com/resources/alpodo-microsoft-partner');
});

test('the Helplines case states the delivery outcome, not the audit scale', async ({ page }) => {
  await page.goto('/case-helplines/');
  const outcomes = page.locator('.outcomes li');
  await expect(outcomes).toHaveCount(3);
  await expect(outcomes.nth(0)).toContainText('1');
  await expect(outcomes.nth(0)).toContainText('primary source for shared organisation data');
  await expect(outcomes.nth(1)).toContainText('6');
  await expect(outcomes.nth(1)).toContainText('team bases');
  await expect(outcomes.nth(2)).toContainText('2024');
  await expect(page.locator('.outcomes')).not.toContainText('Dozens');
  await expect(page.locator('.outcomes')).not.toContainText('Thousands');
});

test('the Helplines case shows consulting ownership and implementation without private detail', async ({ page }) => {
  await page.goto('/case-helplines/');
  const main = page.locator('main');
  await expect(page.locator('.facts')).toContainText('External consultant, project lead and implementation');
  await expect(main).toContainText('I defined the project scope, phases and deliverables');
  await expect(main).toContainText('I designed and built a primary base');
  await expect(main).toContainText('website forms, scripts and external integrations');
  await expect(main).toContainText('field purposes, relationships, formulas and sync behaviour');
  await expect(main).toContainText('planned a phased migration');
  await expect(main).not.toContainText('Two-way sync was assessed and dropped');
  await expect(main).not.toContainText('headhunted');
  await expect(main).not.toContainText('15,802');
  await expect(main).not.toContainText('15802');
  await expect(main).not.toContainText('70%');
  await expect(main).not.toContainText('£');
  await expect(main.locator('a[href*="lucid.app"], a[href*="airtable.com"]')).toHaveCount(0);
});

test('each role on About carries its own description', async ({ page }) => {
  await page.goto('/about/');
  const roles = page.locator('.roles > li');
  await expect(roles).toHaveCount(4);
  for (const name of ['Alpodo', 'Baserow', 'TryMaze', 'Waveclerk']) {
    const role = roles.filter({ hasText: name });
    await expect(role).toHaveCount(1);
    await expect(role.locator('p')).not.toBeEmpty();
  }
});

test('Baserow distinguishes the official title from the work Juliet led', async ({ page }) => {
  await page.goto('/about/');
  const baserow = page.locator('.roles > li').filter({ hasText: 'Baserow' });
  await expect(baserow.locator('span')).toHaveText('Automation, integrations & implementation · 2022 to 2026');
  await expect(baserow.locator('p')).toContainText('My official title was No-code Content Lead.');

  await page.goto('/case-baserow/');
  await expect(page.locator('.page-head p')).toHaveText(
    'I helped enterprise teams connect their tools and put new workflows into use. I also built Baserow’s documentation function.',
  );
  const facts = page.getByRole('region', { name: 'What I owned' }).locator('.facts');
  await expect(facts.locator('div').filter({ hasText: 'Official title' }).locator('dd'))
    .toHaveText('No-code Content Lead');
  await expect(facts.locator('div').filter({ hasText: 'Scope' }).locator('dd'))
    .toHaveText('Automation, integrations, implementation, documentation and onboarding');
});

test('About and TryMaze show the finalist result and unlinked judging credit', async ({ page }) => {
  for (const path of ['/about/', '/case-trymaze/']) {
    await page.goto(path);
    const recognition = page.getByRole('region', { name: 'Recognition' });
    const award = page.getByRole('link', { name: 'Start-Up Founder Award, Women in Tech Awards' });
    const finalist = recognition.getByRole('listitem').filter({ has: award });
    await expect(finalist).toContainText('Finalist · 2022');
    await expect(finalist.getByRole('link')).toHaveAttribute(
      'href', 'https://www.womenintechawards.co.uk/mwit22-finalists-announced/',
    );

    const judge = recognition.getByRole('listitem').filter({
      hasText: 'Judge, Great British Business Heroes',
    });
    await expect(judge).toContainText('Fresh Business Thinking · 2022');
    await expect(judge.getByRole('link')).toHaveCount(0);
  }
});

test('About links to selected press', async ({ page }) => {
  await page.goto('/about/');
  const press = page.getByRole('list', { name: 'Selected features & press' });
  await expect(press.getByRole('listitem')).toHaveCount(8);
  for (const [title, url] of [
    ['Alumni spotlight: Juliet Edjere (LLB Law, 2018)', 'https://oldjoe.co.uk/article/your-stories-spring-2022/#:~:text=Juliet%20Edjere%20(LLB%20Law%2C%202018)'],
    ['Small Business Automation Tips', 'https://www.carolroth.com/community/small-business-automation-tips/'],
    ['53 Experts Share Their Best Digital Marketing Tips', 'https://www.growngs.com/en/blog-articles-53-experts-share-their-best-digital-marketing-tips'],
    ['Incubator scores twice on prestigious watchlist for female entrepreneurs', 'https://www.birmingham.ac.uk/news-archive/2022/university-of-birmingham-incubator-scores-twice-on-prestigious-watchlist-for-female-entrepreneurs'],
    ['Maze, the international relocation start-up based at UoB The Exchange', 'https://b-enterprising.blogspot.com/2022/05/maze-international-relocation-start-up.html'],
    ['My Journey from Startup to Launch (No-Code)', 'https://ukblacktech.com/the-journey-from-startup-to-launch/'],
    ['“The first hard part is starting, so just start”', 'https://www.femfounder.co/femfounderstories/the-first-hard-part-is-starting-so-just-start-with-juliet-edjere'],
    ['Walking through Paradise to see bright things happen', 'https://b-enterprising.blogspot.com/2021/09/walking-through-paradise-to-see-bright.html'],
  ]) {
    await expect(press.getByRole('link', { name: title, exact: true })).toHaveAttribute('href', url);
  }
});

test('the old homepage links still lead to the right collections', async ({ page }) => {
  for (const { hash, name, path } of [
    { hash: 'blog', name: 'Field notes', path: '/blog/' },
    { hash: 'library', name: 'All resources', path: '/resources/' },
  ]) {
    await page.goto(`/#${hash}`);
    const target = page.locator(':target');
    await expect(target).toHaveRole('link');
    await expect(target).toHaveAccessibleName(name);
    await expect(target).toBeInViewport();
    await target.click();
    await expect(page).toHaveURL(path);
  }
});

test('visitors can download the workflow audit and optionally email Juliet', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'the One-Workflow Audit' }).click();
  await expect(page).toHaveURL('/resources/#one-workflow-audit');
  const audit = page.getByRole('region', { name: 'The One-Workflow Audit' });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    audit.getByRole('link', { name: 'Download the editable worksheet (Word)' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('one-workflow-audit.docx');
  expect(await download.failure()).toBeNull();
  await expect(audit.getByRole('link', { name: 'email me about your workflow' })).toHaveAttribute(
    'href', 'mailto:juliet@julietedjere.com?subject=Workflow%20audit',
  );
});

test('the home hero and offer state the wider systems work', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero .kicker')).toHaveCount(0);
  await expect(page.locator('.hero-role')).toHaveText(
    'Non-practising lawyer. I fix the systems teams rely on to get work done.',
  );
  await expect(page.locator('.hero-lede')).toHaveText(
    'I map how work moves, improve the data and tools behind it, and hand over something the team can run.',
  );
  const offer = page.locator('#consulting');
  await expect(
    offer.getByRole('heading', {
      level: 3,
      name: 'Tools change. The work around them decides what sticks.',
    }),
  ).toBeVisible();
  await expect(offer).toContainText(
    'I consult on operations and systems implementation. Bring me one workflow or dataset that’s slowing your team down.',
  );
  await expect(offer).toContainText(/redesign a shared database.*set access permissions.*connect tools/);
  await expect(offer).toContainText(
    'If AI can help with a specific step, I’ll test it with your team and show them how to run it.',
  );
  await expect(offer).toContainText(
    'I build databases in Baserow and use Power Automate, Make, Zapier and APIs to connect tools your team already uses.',
  );
  await expect(offer).toContainText('The handover is the deliverable.');
  await expect(offer).not.toContainText('time, price and margin');
  await expect(page.locator('#contact')).toContainText(
    'If you’re looking for consulting help or hiring, tell me what you’re trying to change and what’s in the way.',
  );
  await expect(offer).toContainText('Legal work is one place this matters.');
  await offer.getByRole('link', { name: 'the Alpodo case study' }).click();
  await expect(page).toHaveURL(/\/case-alpodo\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Alpodo' })).toBeVisible();
});

test('the homepage opening statement reads across two lines on phone and desktop', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const role = page.locator('.hero-role');
    await expect(role).toBeVisible();
    const type = await role.evaluate(async (element) => {
      await document.fonts.ready;
      const style = getComputedStyle(element);
      const text = document.createRange();
      text.selectNodeContents(element);
      return {
        font: style.fontFamily,
        loaded: [...document.fonts].some(
          (face) => face.family.replaceAll('"', '') === 'Instrument Sans' && face.status === 'loaded',
        ),
        weight: style.fontWeight,
        lineCount: new Set([...text.getClientRects()].map(({ top }) => top)).size,
      };
    });
    expect(type.font).toContain('Instrument Sans');
    expect(type.loaded).toBe(true);
    expect(type.weight).toBe('600');
    expect(type.lineCount, `opening line count at ${width}px`).toBe(2);
  }
});

test('the consulting page explains the offer and keeps email first', async ({ page }) => {
  await page.goto('/');
  const offer = page.locator('#consulting');
  await offer.getByRole('link', { name: 'How a consulting project works' }).click();
  await expect(page).toHaveURL(/\/consulting\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Consulting' })).toBeVisible();
  await expect(page.locator('main')).toContainText(
    'Bring that to me. I map how the work actually moves, find where it gets stuck and work out what the data can support.',
  );
  await expect(page.getByRole('listitem').filter({ hasText: 'Hand over' })).toContainText(
    'The handover is the deliverable.',
  );
  await expect(page.locator('main')).toContainText('I do not start with a tool.');
  await expect(page.locator('main')).toContainText(
    'I am a non-practising lawyer, qualified in Nigeria, and I do not take reserved legal work in England and Wales.',
  );
  expect(await page.locator('form').count()).toBe(0);
  const email = page.getByRole('link', { name: 'Email about a project' });
  await expect(email).toHaveAttribute(
    'href', 'mailto:juliet@julietedjere.com?subject=Consulting%20enquiry',
  );
  const chatgpt = page.getByRole('link', { name: 'Ask about Juliet’s work in ChatGPT' });
  await expect(chatgpt).toBeVisible();
  await expect(chatgpt).toHaveAttribute('href', 'https://chatgpt.com/b/jea-operations-ltd');
  await email.focus();
  await page.keyboard.press('Tab');
  await expect(chatgpt).toBeFocused();
  await expect(page.getByRole('link', { name: 'Map one workflow' })).toHaveAttribute(
    'href', '/resources/#one-workflow-audit',
  );
  await expect(page.locator('main')).not.toContainText('%');
  await expect(page.getByRole('link', { name: 'Iteretta' })).toHaveAttribute(
    'href', 'https://iteretta.com/',
  );
  await expect(page.getByRole('heading', { level: 2, name: 'Training is part of the build.' }))
    .toBeVisible();
  await expect(page.locator('main')).toContainText(
    'I run sessions with the people who will use the system and stay close while the new habit settles.',
  );
  await expect(page.getByRole('img', { name: 'Juliet Edjere A., smiling in a white suit' }))
    .toHaveAttribute('src', '/images/juliet-portrait.webp');
  await expect(page.getByRole('img', { name: /Alpodo's delivery review/ }))
    .toHaveAttribute('src', '/images/alpodo-sample.webp');
});

test('the consulting FAQ answers scope and the legal limit', async ({ page }) => {
  await page.goto('/consulting/');
  const questions = page.locator('.faq details');
  await expect(page.getByRole('heading', { level: 2, name: 'Questions' })).toBeVisible();
  await expect(questions).toHaveCount(6);

  const first = questions.first();
  const second = questions.nth(1);
  await expect(first).toHaveJSProperty('open', false);
  await expect(first.locator('.faq-body')).toBeHidden();

  await first.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(first).toHaveJSProperty('open', true);
  await expect(first).toContainText('Operations and data come first.');

  await second.locator('summary').click();
  await expect(second).toHaveJSProperty('open', true);
  await expect(first).toHaveJSProperty('open', false);
  await expect(second).toContainText('I am not admitted in England and Wales');
});

test('Work links to the consulting page', async ({ page }) => {
  await page.goto('/work/');
  await page.getByRole('link', { name: 'How I work with clients' }).click();
  await expect(page).toHaveURL(/\/consulting\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Consulting' })).toBeVisible();
});

test('homepage proof points link to their case evidence', async ({ page }) => {
  await page.goto('/');
  const proof = page.getByRole('region', { name: 'Work in numbers' });
  const figures = proof.getByRole('listitem');
  await expect(figures).toHaveCount(3);
  await expect(figures.nth(0).locator('b')).toHaveText('£25,000');
  await expect(figures.nth(0).locator('span')).toContainText('in grants and product development support');
  await expect(figures.nth(0).getByRole('link', { name: 'Waveclerk' })).toHaveAttribute(
    'href', '/case-waveclerk/',
  );
  await expect(figures.nth(1).locator('b')).toHaveText('1,000+');
  await expect(figures.nth(1).locator('span')).toContainText('Google Play downloads');
  await expect(figures.nth(1).getByRole('link', { name: 'Maze' })).toHaveAttribute(
    'href', '/case-trymaze/',
  );
  await expect(figures.nth(2).locator('b')).toHaveText('200+');
  await expect(figures.nth(2).locator('span')).toContainText('guides published at Baserow');
  await expect(figures.nth(2).getByRole('link', { name: 'Baserow' })).toHaveAttribute(
    'href', '/case-baserow/',
  );
  await figures.nth(0).getByRole('link', { name: 'Maze' }).click();
  await expect(page).toHaveURL('/case-trymaze/');
  await expect(page.getByText(/£10,000 worth of MVP development support/)).toBeVisible();
  const aspire = page.getByText(
    'Winner Adebayo describes how ASPIRE supported her and helped Maze secure a Santander Enterprise Grant',
  );
  await expect(aspire.getByRole('link', { name: 'Kent Business School interview' })).toHaveAttribute(
    'href',
    'https://blogs.kent.ac.uk/kbs-news-events/2022/06/i-could-execute-my-business-ideas-thanks-to-help-from-aspire/',
  );
  await expect(page.getByRole('link', { name: 'My Journey from Startup to Launch (No-Code)' }))
    .toHaveAttribute('href', 'https://ukblacktech.com/the-journey-from-startup-to-launch/');
});

test('the full display name fits the home hero on narrow and wide screens', async ({ page }) => {
  for (const width of [320, 390, 768, 992, 993, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const initial = page.locator(width <= 992 ? '.hero-media-surname small' : '#hero-name small');
    await expect(initial).toBeVisible();
    const fit = await initial.evaluate((node) => {
      const surnameText = document.createRange();
      surnameText.setStart(node.parentNode!, 0);
      surnameText.setEndBefore(node);
      const surname = surnameText.getBoundingClientRect();
      const letter = node.getBoundingClientRect();
      const hero = node.closest('.hero')!.getBoundingClientRect();
      return {
        sameLine: Math.max(surname.top, letter.top) < Math.min(surname.bottom, letter.bottom),
        insideHero: [surname, letter].every((box) => box.left >= hero.left && box.right <= hero.right),
      };
    });
    expect(fit, `surname and initial at ${width}px`).toEqual({ sameLine: true, insideHero: true });
  }
});


test('the cleaned case copy keeps its corrections', async ({ page }) => {
  await page.goto('/case-helplines/');
  await expect(page.locator('.facts')).toContainText('External consultant, project lead and implementation');

  await page.goto('/case-baserow/');
  await expect(page.locator('main')).toContainText('documentation function');
  await expect(page.locator('main')).toContainText('Commercial and support improvements are not measured');

  for (const path of ['/case-bannerbear/', '/case-scrapingbee/']) {
    await page.goto(path);
    await expect(page.locator('main')).not.toContainText('last mile');
  }

  await page.goto('/case-scrapingbee/');
  await expect(page.locator('.outcomes')).toContainText('integration page still lists all four');

  await page.goto('/resources/');
  await expect(page.getByText('Operational systems playbook', { exact: true })).toBeVisible();
  await expect(page.locator('.page-head')).toContainText('review your tools, assess a vendor or design a better workflow');
  await expect(page.getByText('AI is changing how long legal work takes')).toBeVisible();
});

test('the copy consistency choices hold', async ({ page }) => {
  await page.goto('/case-nine/');
  await expect(page.locator('main')).not.toContainText('Mio');
  await expect(page.locator('main')).toContainText('I reviewed Nine\'s messaging and competitive positioning');

  await page.goto('/about/');
  await expect(page.locator('.page-head')).toContainText(
    'I help teams improve how work moves between people and tools, from the data they rely on to the training they need after launch.',
  );
  await expect(page.locator('.roles')).toContainText('July 2026 to present');
  const aboutBackground = page.getByRole('region', { name: 'Background' });
  await expect(aboutBackground.getByRole('heading')).toHaveText('Background');
  await expect(aboutBackground.locator('.about-copy > p:first-child')).toContainText(
    'I trained in law, co-founded startups and led solutions and implementation at Baserow.',
  );
  await expect(page.locator('.about-open')).toHaveText(
    "I'm open to consulting projects and other opportunities in operations, technology and implementation. " +
    'That includes legal technology, legal operations and knowledge management work with in-house teams or the companies that support them.',
  );
  await expect(page.locator('.about-limit')).toContainText(
    'I am qualified to practise in Nigeria and not admitted in England and Wales.',
  );
  const credentials = page.locator('.credentials');
  await expect(credentials.getByRole('listitem')).toHaveText([
    'B.L., Barrister & Solicitor of the Supreme Court of Nigeria',
    'LLM, Commercial Legal Practice, BPP Law School (Distinction)',
    'PgDip, Legal Practice Course (LPC), BPP Law School',
    'LL.B., University of Birmingham',
    'B.Sc., International Law & Diplomacy, Babcock University',
    'UK Global Talent, endorsed by Tech Nation in digital technology',
  ]);
  await expect(page.getByText(
    'I started building websites in 2012, when I ran my own blog. In 2020, I worked on GradRange, an early venture, and joined Founder Institute.',
    { exact: true },
  )).toBeVisible();
  const teaching = page.locator('.lead-story p').filter({ hasText: 'I also teach people how to build and run better systems' });
  await expect(teaching).toContainText('I built Iteretta');
  await expect(teaching).toContainText('AI workflow automation, AI product management and governance');
  await expect(teaching).toContainText('realistic business problems and build projects for their portfolios');
  await expect(teaching.getByRole('link', { name: 'Iteretta' })).toHaveAttribute('href', 'https://iteretta.com/');
  await expect(teaching.getByRole('link', { name: 'Field notes' })).toHaveAttribute('href', '/blog/');

  await page.goto('/');
  await expect(page.locator('.hero-foot')).toContainText('Operations · Data · Legal technology');
  const workNumbers = page.locator('.work-list .row-no');
  await expect(workNumbers).toHaveText([
    '01', '02', '03', '04', '05', '06', '07', '08',
  ]);
  for (const number of await workNumbers.all()) {
    await expect(number).toBeVisible();
  }
  const background = page.getByRole('region', { name: 'Background' });
  await expect(background.getByText('I trained in law, then moved into technology and operations.', {
    exact: false,
  })).toBeVisible();
  await expect(background.locator('.about-open')).toHaveText(
    "I'm open to consulting projects and other opportunities in operations, technology and implementation.",
  );

  const cases = [
    '/case-alpodo/',
    '/case-baserow/',
    '/case-nine/',
    '/case-trymaze/',
    '/case-waveclerk/',
    '/case-bannerbear/',
    '/case-scrapingbee/',
    '/case-helplines/',
  ];
  for (const path of cases) {
    await page.goto(path);
    await expect(page.locator('.case-foot a').last()).toHaveText(/Back to work/);
  }
});

test('Work catalogue rows start with the project name', async ({ page }) => {
  await page.goto('/work/');
  await expect(page.locator('.typed-row')).toHaveText([
    /^TryMaze/, /^Waveclerk/, /^Bannerbear/, /^ScrapingBee/,
  ]);
});
