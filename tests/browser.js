// Appended to a temporary test copy by browser.py. Never included in index.html.
window.addEventListener('load', async () => {
  const check = (value, message) => { if (!value) throw Error(message); };
  try {
    if (document.documentElement.lang !== 'en') $('lang').click();
    check(document.querySelector('.brand img').naturalWidth > 0, 'Logo failed to load');
    check(document.querySelectorAll('.cell').length === 25, 'Incomplete matrix');
    $('sample').click();
    check($('summary').textContent.includes('12') && $('result').textContent.includes('Verify the rollback'), 'Example');
    $('verified').click();
    check($('result').textContent.includes('Checks complete'), 'Readiness');
    $('rollback').value = 'Restore the previous configuration and retest.';
    $('rollback').dispatchEvent(new Event('input'));
    check(!$('verified').checked, 'A revised plan must be verified again');
    document.querySelector('[data-i="2"][data-j="2"]').click();
    $('standard').click();
    check($('result').textContent.includes('Standard'), 'Standard path');
    $('emergency').click();
    check($('result').textContent.includes('ECAB'), 'Emergency override');
    $('title').value = '=2+2 <example> & اختبار';
    $('title').dispatchEvent(new Event('input'));
    $('save').click();
    check(JSON.parse(localStorage.getItem(key)).length === 1, 'Local save');
    $('list').click();
    check($('rows').textContent.includes('<example>'), 'Literal title');
    $('filter').value = '3';
    $('filter').dispatchEvent(new Event('change'));
    check($('export').disabled, 'Empty filter');
    $('lang').click();
    check(document.documentElement.dir === 'rtl' && $('main').textContent.includes('سجل التغييرات'), 'Arabic');
    document.querySelector('[data-open]').click();
    window.print = () => {};
    $('pdf').click();
    check($('paper').textContent.includes('تقييم التغيير'), 'Print layout');
    const bytes = await workbook([report(change).map(pair => pair[1])]).arrayBuffer();
    const xml = new TextDecoder().decode(bytes);
    check(xml.startsWith('PK') && xml.includes('=2+2 &lt;example&gt; &amp; اختبار') && !xml.includes('<f>'), 'Excel literals');
    document.documentElement.dataset.checks = 'passed';
  } catch (error) {
    document.documentElement.dataset.checks = 'failed';
    document.documentElement.dataset.error = error.message;
  }
});
