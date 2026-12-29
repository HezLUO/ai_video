import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(process.argv[2] ?? 'examples/storyboard-prototype.html', 'utf8');

const browser = await chromium.launch({channel:'chrome'});
try {
  for (const width of [320, 390]) {
    const page = await browser.newPage({viewport:{width, height: width === 320 ? 568 : 844}});
    await page.route('**/*', route => route.fulfill({contentType:'text/html', body:html}));
    for (const variant of ['A','B']) {
      await page.goto('https://storyboard.invalid/?variant=' + variant);
      const scenes = await page.evaluate(async () => {
        await document.fonts.ready;
        return frames.map((_, index) => {
          jump(index);
          document.getAnimations().forEach(animation => animation.finish());
          const box = document.querySelector('section').getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(document.querySelector('section'));
          const clipped = [...range.getClientRects()].some(r =>
            r.left < box.left-1 || r.right > box.right+1 || r.top < box.top-1 || r.bottom > box.bottom+1);
          const column = document.querySelector('.grid span:nth-child(2)')?.getBoundingClientRect();
          return {clipped, xy: column && [column.left-box.left,column.top-box.top], text: document.querySelector('section').innerText};
        });
      });
      const label = variant + ' at ' + width;
      scenes.forEach((scene,i) => assert.ok(!scene.clipped, label + ' overflow scene ' + (i+1)));
      const columns = scenes.map(s => s.xy).filter(Boolean);
      assert.ok(columns.length >= 2, label + ' missing grid');
      for (const xy of columns) assert.deepEqual(xy, columns[0], label + ' column moved');
      const terms = Array.from({length:1000}, (_,i) => i+1).filter(n => n%10 === 7);
      const sum = terms.reduce((a,b) => a+b, 0);
      assert.ok(scenes.some(s => s.text.replace(/\s/g,'').includes(String(sum))), label + ' incorrect sum');
      console.log(label, scenes.length, 'scenes passed');
    }
    await page.close();
  }
  if (!process.argv[2]) {
    const page = await browser.newPage();
    await page.goto(new URL('../examples/square-music.html', import.meta.url).href);
    assert.equal(await page.locator('#seek').getAttribute('max'), '28');
    for (const [seconds, text] of [[4, '直线'], [12.6, '两端对齐'], [20, '16 − 15 = 1'], [28, '数学崩了']]) {
      await page.evaluate(t => go(t, false), seconds);
      assert.ok((await page.locator('#stage').textContent()).includes(text), 'Wrong picture at ' + seconds);
    }
    assert.equal(await page.locator('#stamp').textContent(), '0.0 / 28 s');
    console.log('Square B scene changes and loop passed');
  }
} finally {
  await browser.close();
}
