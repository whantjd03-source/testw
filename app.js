const icons = {
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  list: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8m-8 6h8"/>',
  chart: '<path d="M4 4v16h16M9 15v-3m5 3V8m5 7V5"/>',
  home: '<path d="m3 10 9-7 9 7v10H3zM9 20v-6h6v6"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  reset: '<path d="M4 10a8 8 0 1 1 1 7m-1-13v6h6"/>',
  alert: '<path d="M12 8v5m0 4h.01M10.3 4.4l-8 14A1 1 0 0 0 3.2 20h17.6a1 1 0 0 0 .9-1.6l-8-14a2 2 0 0 0-3.4 0Z"/>',
  flag: '<path d="M5 21V4m0 1c5-5 9 4 15-1v11c-6 5-10-4-15 1"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2m1-15a3 3 0 1 1 0 6m3 9v-2a5 5 0 0 0-3-4.6"/>',
  external: '<path d="M13 5h6v6m0-6-8 8m8 0v6H5V5h6"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24">' + icons[name] + '</svg>';
const $ = id => document.getElementById(id);
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));

const seed = [
  ['후방 카메라 전환 시 화면이 검게 표시됨','Camera','Critical','Always','P33A,P33B','김지우'],
  ['블루투스 재연결 후 미디어 볼륨 초기화','Connectivity','Major','Sometimes','P33A','박서준'],
  ['경로 재탐색 시 도착 시간이 갱신되지 않음','Navigation','Major','Always','P33B','이하은'],
  ['음성 인식 안내가 음악을 중단한 뒤 재개하지 않음','Voice Control','Major','Random','P33A,P33C','김지우'],
  ['야간 모드 전환 시 일부 아이콘 색상 불일치','Display','Minor','Sometimes','P33C','최민재'],
  ['시동 직후 클러스터 경고 문구가 사라지지 않음','Cluster','Critical','Once','P33B','박서준'],
  ['USB 재생 목록의 곡 순서가 잘못 표시됨','Media','Minor','Always','P33A','이하은'],
  ['설정 화면 라벨 간격 조정 필요','Settings','Comment','Always','P33C','김지우'],
  ['주차 보조 안내음이 늦게 재생됨','Camera','Major','Sometimes','P33A','정다은'],
  ['즐겨찾기 목적지가 중복 표시됨','Navigation','Minor','Random','P33B','박서준'],
  ['통화 종료 후 오디오 출력이 복구되지 않음','Connectivity','Critical','Sometimes','P33C','김지우'],
  ['도움말 메뉴에서 번역 문구가 잘림','Settings','Comment','Once','P33A','최민재'],
];
let issues = seed.map(([summary,module,severity,frequency,vehicles,submitter], index) => ({
  id: 'QA-' + (1084-index), summary, module, severity, frequency, submitter,
  vehicles: vehicles.split(','), version: index < 5 ? 'v2.8.1' : 'v2.8.0',
  testCase: 'TC-' + (210+index), category: ['Functional', 'Regression', 'Integration'][index%3],
  description: summary + '\n관련 테스트 케이스에서 확인한 샘플 이슈입니다.',
  url: 'https://example.com/?issue=QA-' + (1084-index)
}));
const labels = {module:'모듈', severity:'중요도', frequency:'발생빈도', category:'테스트 유형'};
const fields = Object.keys(labels);
const pageSize = 8;
let page = 1;
const number = new Intl.NumberFormat('ko-KR');
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const show = value => esc(value) || '—';
const chip = (value, tone = '') => '<span class="chip ' + tone + '">' + show(value) + '</span>';
const tokens = values => values.length ? values.map(value => chip(value)).join('') : '—';
const severityTone = value => ['critical','major','minor','comment'].find(tone => tone === value.toLowerCase()) || '';
const frequencyTone = value => ['always','sometimes','random','once'].find(tone => tone === value.toLowerCase()) || '';
const avatar = name => '<span class="avatar" aria-hidden="true">' + esc(Array.from(name)[0]) + '</span>';

function idLink(issue) {
  if (!issue.url || !/^https?:\/\//i.test(issue.url)) return show(issue.id);
  return '<a class="id" target="_blank" rel="noopener noreferrer" href="' + esc(issue.url) + '">' + show(issue.id) + icon('external') + '</a>';
}

function renderData() {
  const submitters = new Map();
  issues.forEach(({submitter}) => {
    const name = submitter || '미기재';
    submitters.set(name, (submitters.get(name) || 0) + 1);
  });
  const cards = [
    ['list','전체 이슈',issues.length],
    ['alert','Critical',issues.filter(issue => severityTone(issue.severity) === 'critical').length],
    ['flag','Major',issues.filter(issue => severityTone(issue.severity) === 'major').length],
    ['users','등록자',new Set(issues.map(issue => issue.submitter).filter(Boolean)).size],
  ];
  $('stats').innerHTML = cards.map(([name,label,count]) => '<article class="stat"><span class="stat-icon">' + icon(name) + '</span><div><p>' + label + '</p><strong>' + number.format(count) + '</strong></div></article>').join('');
  const ranked = [...submitters].sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0], 'ko'));
  $('bars').innerHTML = ranked.map(([name,count]) => '<div class="bar-row"><span class="person">' + avatar(name) + esc(name) + '</span><div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:' + (count/ranked[0][1]*100) + '%"></div></div><strong>' + number.format(count) + '건</strong></div>').join('') || '<p class="empty">집계할 이슈가 없습니다.</p>';
  for (const field of fields) {
    const distinct = [...new Set(issues.map(issue => issue[field]).filter(Boolean))].sort();
    $(field).replaceChildren(new Option('전체 ' + labels[field], ''), ...distinct.map(value => new Option(value, value)));
  }
  resetFilters();
}

function renderTable() {
  const query = $('query').value.trim().toLowerCase();
  const filtered = issues.map((issue,index) => ({issue,index})).filter(({issue}) =>
    fields.every(field => !$(field).value || issue[field] === $(field).value) &&
    [issue.id, issue.summary, issue.module, issue.submitter, issue.testCase, issue.category, ...issue.vehicles].some(value => value.toLowerCase().includes(query))
  );
  const pages = Math.max(1,Math.ceil(filtered.length/pageSize));
  page = Math.max(1,Math.min(page,pages));
  const start = (page-1)*pageSize;
  $('count').textContent = number.format(filtered.length) + '건';
  $('rows').innerHTML = filtered.slice(start,start+pageSize).map(({issue,index}) =>
    '<tr><td>' + idLink(issue) + '</td><td><button class="summary" data-index="' + index + '">' + (esc(issue.summary) || '상세 보기') + '</button></td><td>' + show(issue.module) + '</td><td>' + (issue.severity ? chip(issue.severity,severityTone(issue.severity)) : '—') + '</td><td>' + (issue.frequency ? '<span class="frequency ' + frequencyTone(issue.frequency) + '">' + esc(issue.frequency) + '</span>' : '—') + '</td><td class="version">' + show(issue.version) + '</td><td>' + tokens(issue.vehicles) + '</td><td>' + (issue.submitter ? '<span class="person">' + avatar(issue.submitter) + esc(issue.submitter) + '</span>' : '—') + '</td><td><button class="chevron" data-index="' + index + '" aria-label="' + esc(issue.id) + ' 상세 보기">' + icon('right') + '</button></td></tr>'
  ).join('') || '<tr><td class="empty" colspan="9">조건에 맞는 이슈가 없습니다.</td></tr>';
  $('range').textContent = filtered.length ? number.format(start+1) + '–' + number.format(Math.min(start+pageSize,filtered.length)) + ' / ' + number.format(filtered.length) + '건' : '0건';
  $('page').textContent = page + ' / ' + pages;
  $('prev').disabled = page === 1;
  $('next').disabled = page === pages;
}

function resetFilters() {
  $('query').value = '';
  fields.forEach(field => $(field).value = '');
  page = 1;
  renderTable();
}

function switchTab() {
  const reports = location.hash === '#reports';
  $('issues-panel').hidden = reports;
  $('reports-panel').hidden = !reports;
  $('title').textContent = $('crumb').textContent = reports ? '등록자 통계' : '이슈 목록';
  $('subtitle').textContent = reports ? '등록자별로 발견한 이슈 건수를 확인하세요.' : '테스트에서 발견된 품질 이슈를 한곳에서 확인하세요.';
  document.querySelectorAll('[data-tab]').forEach(link => {
    if ((link.dataset.tab === 'reports') === reports) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
}

$('rows').addEventListener('click', event => {
  const button = event.target.closest('button[data-index]');
  if (!button) return;
  const issue = issues[Number(button.dataset.index)];
  const detail = [
    ['Test Case ID',show(issue.testCase)], ['테스트 유형',show(issue.category)],
    ['모듈',show(issue.module)], ['등록자',show(issue.submitter)],
    ['발생 버전',show(issue.version)], ['발생빈도',show(issue.frequency)],
    ['중요도',issue.severity ? chip(issue.severity,severityTone(issue.severity)) : '—'], ['차량 향지',tokens(issue.vehicles)],
  ];
  $('detail-content').innerHTML = idLink(issue) + '<h2 id="detail-title">' + show(issue.summary) + '</h2><dl class="meta">' +
    detail.map(([label,value]) => '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('') +
    '</dl><h2>이슈 설명</h2><p class="description">' + (esc(issue.description) || '등록된 설명이 없습니다.') + '</p>';
  $('detail').showModal();
});
$('detail').addEventListener('click', event => {
  if (event.target === $('detail') && event.clientX < $('detail').getBoundingClientRect().left) $('detail').close();
});
$('query').addEventListener('input', () => { page = 1; renderTable(); });
fields.forEach(field => $(field).addEventListener('change', () => { page = 1; renderTable(); }));
$('reset').addEventListener('click', resetFilters);
$('prev').addEventListener('click', () => { page--; renderTable(); });
$('next').addEventListener('click', () => { page++; renderTable(); });
document.addEventListener('keydown', event => {
  if (event.key === '/' && !event.target.matches('input,select,textarea,[contenteditable]') && !$('issues-panel').hidden && !$('detail').open) {
    event.preventDefault();
    $('query').focus();
  }
});
let directory;
let folderFiles = [];
let reading = false;
const isIssueFile = name => !name.startsWith('~$') && /\.(xlsx|xlsm|csv)$/i.test(name);

function setNotice(message, error = false) {
  $('notice').classList.toggle('error', error);
  $('notice').textContent = message;
  $('notice').hidden = !message;
}

async function readLocalFiles(read) {
  if (reading) return;
  reading = true;
  const controls = ['file', 'choose-folder', 'folder-input', 'folder-files', 'refresh-folder'];
  controls.forEach(id => $(id).disabled = true);
  try {
    await read();
  } catch (error) {
    if (error.name === 'NotAllowedError') {
      setNotice('브라우저에서 폴더 읽기 권한을 허용하거나 파일을 직접 열어 주세요.', true);
    } else if (error.name !== 'AbortError') {
      setNotice(error.message || '파일을 읽을 수 없습니다.', true);
    }
  } finally {
    reading = false;
    controls.forEach(id => $(id).disabled = false);
    $('folder-files').disabled = !folderFiles.length;
  }
}

async function showIssueFile(file) {
  setNotice('엑셀을 읽는 중…');
  issues = await window.importIssues(file);
  $('source').textContent = $('source').title = file.name;
  renderData();
  setNotice(number.format(issues.length) + '건을 불러왔습니다.');
}

async function showFolder(name, files) {
  folderFiles = files.filter(file => isIssueFile(file.name)).sort((a, b) =>
    b.lastModified - a.lastModified || a.name.localeCompare(b.name, 'ko')
  );
  $('folder-bar').hidden = false;
  $('folder-name').textContent = $('folder-name').title = name;
  $('refresh-label').textContent = directory ? '폴더 다시 읽기' : '폴더 다시 선택';
  $('folder-files').replaceChildren(...folderFiles.map((file, index) => new Option(file.name, String(index))));
  if (folderFiles.length) {
    await showIssueFile(folderFiles[0]);
  } else {
    $('folder-files').append(new Option('지원하는 파일 없음', ''));
    setNotice('선택한 폴더 바로 아래에 XLSX, XLSM 또는 CSV 파일을 넣고 다시 열어 주세요.', true);
  }
}

async function readDirectory(handle) {
  setNotice('폴더에서 엑셀을 찾는 중…');
  const files = [];
  for await (const entry of handle.values()) {
    if (entry.kind === 'file' && isIssueFile(entry.name)) {
      files.push(await entry.getFile());
    }
  }
  directory = handle;
  await showFolder(handle.name, files);
}

$('choose-folder').addEventListener('click', () => {
  if (typeof window.showDirectoryPicker !== 'function') {
    $('folder-input').click();
    return;
  }
  readLocalFiles(async () => {
    const handle = await window.showDirectoryPicker({mode: 'read'});
    await readDirectory(handle);
  });
});
$('folder-input').addEventListener('change', event => {
  const files = Array.from(event.target.files);
  event.target.value = '';
  if (!files.length) return;
  const name = files[0].webkitRelativePath.split('/')[0];
  const directFiles = files.filter(file => file.webkitRelativePath.split('/').length === 2);
  readLocalFiles(async () => {
    directory = undefined;
    await showFolder(name, directFiles);
  });
});
$('refresh-folder').addEventListener('click', () => {
  if (directory) readLocalFiles(() => readDirectory(directory));
  else $('folder-input').click();
});
$('folder-files').addEventListener('change', event => {
  const file = folderFiles[Number(event.target.value)];
  if (file) readLocalFiles(() => showIssueFile(file));
});
$('file').addEventListener('change', event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (file) readLocalFiles(() => showIssueFile(file));
});
window.addEventListener('hashchange', switchTab);
renderData();
switchTab();
