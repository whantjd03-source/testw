(() => {
  const fields = {
    id: ['id'],
    summary: ['name', 'summary'],
    module: ['featurelevel1'],
    testCase: ['testcaseid'],
    category: ['testcategory'],
    submitter: ['submittedby'],
    version: ['affectedversion'],
    frequency: ['reproducibility'],
    severity: ['severity'],
    vehicles: ['variantvehicleinfo'],
    description: ['description'],
    url: ['url', 'issueurl', 'link'],
  };

  function cellText(cell) {
    return cell && cell.t !== 'z' ? String(cell.w ?? cell.v ?? '').trim() : '';
  }

  function isIssueUrl(value) {
    if (!value || !/^https?:\/\//i.test(value)) return false;
    try {
      return Boolean(new URL(value).hostname);
    } catch {
      return false;
    }
  }

  function rowsIn(sheet) {
    const rows = new Map();
    for (const address of Object.keys(sheet)) {
      if (address.startsWith('!')) continue;
      const {r: rowNumber, c: column} = XLSX.utils.decode_cell(address);
      let row = rows.get(rowNumber);
      if (!row) rows.set(rowNumber, row = []);
      row[column] = sheet[address];
    }
    return [...rows.keys()].sort((a, b) => a - b).map(rowNumber => rows.get(rowNumber));
  }

  function readRows(rows) {
    let columns;
    const headerIndex = rows.findIndex(row => {
      const names = row.map(cell => cellText(cell).toLowerCase().replace(/[^a-z0-9]/g, ''));
      columns = Object.fromEntries(Object.entries(fields).map(([field, aliases]) => [
        field, aliases.map(name => names.indexOf(name)).find(index => index >= 0),
      ]));
      return columns.id !== undefined && columns.summary !== undefined;
    });
    if (headerIndex < 0) return null;

    const issues = [];
    for (const row of rows.slice(headerIndex + 1)) {
      const issue = Object.fromEntries(Object.keys(fields).map(field => [field, cellText(row[columns[field]])]));
      const idCell = row[columns.id];
      const formula = (idCell?.f || issue.id).match(/^=?HYPERLINK\(\s*"((?:[^"]|"")*)"\s*(?:[,;]\s*([\s\S]*))?\)$/i);
      const linkedUrl = formula?.[1].replaceAll('""', '"').trim();
      if (formula) {
        const label = formula[2]?.trim().match(/^"((?:[^"]|"")*)"$/);
        const cachedLabel = idCell?.f ? issue.id : '';
        issue.id = label?.[1].replaceAll('""', '"') || cachedLabel || linkedUrl;
      }
      if (!issue.id && !issue.summary) continue;

      issue.url = [idCell?.l?.Target, linkedUrl, issue.url, issue.id].find(isIssueUrl) || '';
      issue.vehicles = [...new Set(issue.vehicles.split(/\\?,/).map(value => value.trim()).filter(Boolean))];
      issues.push(issue);
    }
    return issues;
  }

  window.importIssues = async file => {
    const kind = file.name.split('.').pop().toLowerCase();
    if (!['xlsx', 'xlsm', 'csv'].includes(kind)) {
      throw new Error('XLSX, XLSM 또는 UTF-8 CSV 파일을 선택해 주세요.');
    }
    if (file.size === 0 || file.size > 15 * 1024 * 1024) {
      throw new Error('내용이 있는 15 MB 이하의 파일을 선택해 주세요.');
    }

    let workbook;
    try {
      const data = await file.arrayBuffer();
      const options = {sheetStubs: true, raw: true, cellFormula: true, cellHTML: false};
      if (kind === 'csv') {
        const text = new TextDecoder('utf-8', {fatal: true}).decode(data);
        workbook = XLSX.read(text, {...options, type: 'string', FS: ','});
      } else {
        const signature = new Uint8Array(data, 0, Math.min(4, data.byteLength));
        if (signature[0] !== 0x50 || signature[1] !== 0x4b || signature[2] !== 0x03 || signature[3] !== 0x04) {
          throw new Error();
        }
        workbook = XLSX.read(data, options);
      }
    } catch {
      throw new Error(kind === 'csv' ? 'CSV 파일을 UTF-8로 저장한 뒤 다시 선택해 주세요.' : '파일을 읽을 수 없습니다. 엑셀 파일을 확인해 주세요.');
    }

    const groups = workbook.SheetNames
      .filter((_, index) => !workbook.Workbook?.Sheets?.[index]?.Hidden)
      .map(name => readRows(rowsIn(workbook.Sheets[name])))
      .filter(group => group !== null);
    if (!groups.length) {
      throw new Error('파일에서 ID 및 Name(또는 Summary) 헤더를 찾을 수 없습니다.');
    }
    return groups.flat();
  };
})();
