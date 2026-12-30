---
title: 員工通訊錄 / Employee directory
tags: [data, employees, directory, org chart, reporting line, contacts]
---

# 員工通訊錄（Employee directory）

Larkspur Outfitters 總部共有 120 人。人資部門匯出的名單包含 106 位在職員工、8 位承包人員及 6 位離職員工。全員大會由總部舉辦。

**完整資料見 JSON 檔 `~/workplace/knowledge/larkspur/data/employees.json`**，格式為陣列，每人一筆。欄位包括員工編號 `id`、姓名 `name`、部門 `dept`、職稱 `title`、主管的員工編號 `manager`、到職日 `joined`、在職狀態 `status`（Active 或 Departed）、人員類型 `type`（Employee 或 Contractor），以及電話 `phone`。實作時直接將檔案複製到專案，不可重打或更改內容。

**隸屬關係**：各部門設一位主管（`manager` 為 `null`），其餘人員向部門主管報告。研發中心（R&D Center）和業務部（Sales）規模較大，各設兩位組長（Engineering Manager 或 Regional Sales Manager）。組長向部門主管報告，組員則向組長報告。承包人員也有主管，但不能擔任部門主管或組長。離職員工保留離職前的職稱及主管資料。

電話號碼屬於個資，顯示方式見個資顯示標準 PII-1 至 PII-4。可中獎的對象見公司抽獎規則 RULE-1。此處姓名和電話號碼皆為虛構，555-01xx 號碼區段保留供虛構用途。

前 10 筆資料如下，電話號碼依 PII-1 遮蔽。

| 員工編號 | 姓名 | 部門 | 職稱 | 主管 | 到職日 | 狀態 | 類型 | 電話 |
|---|---|---|---|---|---|---|---|---|
| LK190108 | Noah Haddad | R&D Center | VP of Engineering | — | 2019-06-14 | Active | Employee | ***-***-0117 |
| LK220116 | Hannah Mbeki | R&D Center | Software Engineer | LK230172 | 2022-11-27 | Active | Employee | ***-***-0134 |
| LK250124 | Kenji Alvarez | R&D Center | Senior Software Engineer | LK210140 | 2025-04-12 | Active | Employee | ***-***-0151 |
| LK180132 | Imani Ferraro | R&D Center | QA Engineer | LK230172 | 2018-09-25 | Active | Employee | ***-***-0168 |
| LK210140 | Dmitri Bergstrom | R&D Center | Engineering Manager | LK190108 | 2021-02-10 | Active | Employee | ***-***-0185 |
| LK240148 | Aisha Moreau | R&D Center | Software Engineer | LK230172 | 2024-07-23 | Active | Contractor | ***-***-0102 |
| LK170156 | Lucas Novak | R&D Center | Senior Software Engineer | LK210140 | 2017-12-08 | Active | Employee | ***-***-0119 |
| LK200164 | Sofia Vasquez | R&D Center | QA Engineer | LK230172 | 2020-05-21 | Active | Employee | ***-***-0136 |
| LK230172 | Victor Kowalski | R&D Center | Engineering Manager | LK190108 | 2023-10-06 | Active | Employee | ***-***-0153 |
| LK160180 | Tessa Mbeki | R&D Center | Software Engineer | LK230172 | 2016-03-19 | Departed | Employee | ***-***-0170 |
