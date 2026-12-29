const version='qabas-timss-2027-training-729-r25-answer-tables';
// Question diagrams are needed by the assessment engine even on the first offline attempt.
const assessmentQuestionGraphs=[
  'timss4math-source-ch1-19-graph.webp',
  'timss4math-source-memo1-add-15-graph.webp',
  'timss4math-source-memo1-add-4-graph.webp',
  'timss4math-source-memo1-add-7-graph.webp',
  'timss4math-source-memo1-algebra-11-graph.webp',
  'timss4math-source-memo1-algebra-18-graph.webp',
  'timss4math-source-memo1-algebra-19-graph.webp',
  'timss4math-source-memo1-algebra-21-graph.webp',
  'timss4math-source-memo1-algebra-22-graph.webp',
  'timss4math-source-memo1-algebra-25-graph.webp',
  'timss4math-source-memo1-algebra-26-graph.webp',
  'timss4math-source-memo1-algebra-30-graph.webp',
  'timss4math-source-memo1-algebra-31-graph.webp',
  'timss4math-source-memo1-data-11-graph.webp',
  'timss4math-source-memo1-data-13-graph.webp',
  'timss4math-source-memo1-data-14-graph.webp',
  'timss4math-source-memo1-data-15-graph.webp',
  'timss4math-source-memo1-data-16-graph.webp',
  'timss4math-source-memo1-data-17-graph.webp',
  'timss4math-source-memo1-data-18-graph.webp',
  'timss4math-source-memo1-data-19-graph.webp',
  'timss4math-source-memo1-data-20-graph.webp',
  'timss4math-source-memo1-data-21-graph.webp',
  'timss4math-source-memo1-data-22-graph.webp',
  'timss4math-source-memo1-data-23-graph.webp',
  'timss4math-source-memo1-data-25-graph.webp',
  'timss4math-source-memo1-data-26-graph.webp',
  'timss4math-source-memo1-data-27-graph.webp',
  'timss4math-source-memo1-data-8-graph.webp',
  'timss4math-source-memo1-data-9-graph.webp',
  'timss4math-source-memo2-17-graph.webp',
  'timss4math-source-memo2-decimals-10-graph.webp',
  'timss4math-source-memo2-decimals-9-graph.webp',
  'timss4math-source-memo2-fractions-1-graph.webp',
  'timss4math-source-memo2-fractions-2-graph.webp',
  'timss4math-source-memo2-fractions-3-graph.webp',
  'timss4math-source-memo2-fractions-5-graph.webp',
  'timss4math-source-memo2-fractions-9-graph.webp',
  'timss4math-source-memo2-measure-1-graph.webp',
  'timss4math-source-memo2-measure-10-graph.webp',
  'timss4math-source-memo2-measure-11-graph.webp',
  'timss4math-source-memo2-measure-12-graph.webp',
  'timss4math-source-memo2-measure-17-graph.webp',
  'timss4math-source-memo2-measure-19-graph.webp',
  'timss4math-source-memo2-measure-2-graph.webp',
  'timss4math-source-memo2-measure-21-graph.webp',
  'timss4math-source-memo2-measure-22-graph.webp',
  'timss4math-source-memo2-measure-23-graph.webp',
  'timss4math-source-memo2-measure-24-graph.webp',
  'timss4math-source-memo2-measure-25-graph.webp',
  'timss4math-source-memo2-measure-26-graph.webp',
  'timss4math-source-memo2-measure-27-graph.webp',
  'timss4math-source-memo2-measure-28-graph.webp',
  'timss4math-source-memo2-measure-3-graph.webp',
  'timss4math-source-memo2-measure-33-graph.webp',
  'timss4math-source-memo2-measure-34-graph.webp',
  'timss4math-source-memo2-measure-35-graph.webp',
  'timss4math-source-memo2-measure-4-graph.webp',
  'timss4math-source-memo2-measure-5-graph.webp',
  'timss4math-source-memo2-measure-6-graph.webp',
  'timss4math-source-memo2-measure-7-graph.webp',
  'timss4math-source-memo2-measure-8-graph.webp',
  'timss4math-source-memo2-measure-9-graph.webp',
  'timss4math-source-memo2-shapes-1-graph.webp',
  'timss4math-source-memo2-shapes-10-graph.webp',
  'timss4math-source-memo2-shapes-11-graph.webp',
  'timss4math-source-memo2-shapes-12-graph.webp',
  'timss4math-source-memo2-shapes-13-graph.webp',
  'timss4math-source-memo2-shapes-14-graph.webp',
  'timss4math-source-memo2-shapes-15-graph.webp',
  'timss4math-source-memo2-shapes-16-graph.webp',
  'timss4math-source-memo2-shapes-17-graph.webp',
  'timss4math-source-memo2-shapes-18-graph.webp',
  'timss4math-source-memo2-shapes-19-graph-display.webp',
  'timss4math-source-memo2-shapes-19-graph.webp',
  'timss4math-source-memo2-shapes-2-graph.webp',
  'timss4math-source-memo2-shapes-20-graph-display.webp',
  'timss4math-source-memo2-shapes-20-graph.webp',
  'timss4math-source-memo2-shapes-21-graph.webp',
  'timss4math-source-memo2-shapes-22-graph.webp',
  'timss4math-source-memo2-shapes-24-graph.webp',
  'timss4math-source-memo2-shapes-3-graph.webp',
  'timss4math-source-memo2-shapes-4-graph.webp',
  'timss4math-source-memo2-shapes-5-graph.webp',
  'timss4math-source-memo2-shapes-6-graph.webp',
  'timss4math-source-memo2-shapes-7-graph.webp',
  'timss4math-source-memo2-shapes-8-graph.webp',
  'timss4math-source-memo2-shapes-9-graph.webp',
  'timss4math-source-memo2-spatial-10-graph.webp',
  'timss4math-source-memo2-spatial-11-graph.webp',
  'timss4math-source-memo2-spatial-12-graph.webp',
  'timss4math-source-memo2-spatial-15-graph.webp',
  'timss4math-source-memo2-spatial-16-graph.webp',
  'timss4math-source-memo2-spatial-17-graph.webp',
  'timss4math-source-memo2-spatial-5-graph.webp',
  'timss4math-source-memo2-spatial-6-graph.webp',
  'timss4math-source-memo2-spatial-7-graph.webp',
  'timss4math-source-memo2-spatial-8-graph.webp',
  'timss4math-source-memo2-spatial-9-graph.webp',
  'timss4science-source-g4s-paper-01-01-graph.webp',
  'timss4science-source-g4s-paper-01-03-graph.webp',
  'timss4science-source-g4s-paper-01-08-graph.webp',
  'timss4science-source-g4s-paper-01-09-graph.webp',
  'timss4science-source-g4s-paper-01-11-graph.webp',
  'timss4science-source-g4s-paper-01-14-graph.webp',
  'timss4science-source-g4s-paper-02-01-graph.webp',
  'timss4science-source-g4s-paper-02-02-graph.webp',
  'timss4science-source-g4s-paper-02-03-graph.webp',
  'timss4science-source-g4s-paper-02-04-graph.webp',
  'timss4science-source-g4s-paper-02-09-graph.webp',
  'timss4science-source-g4s-paper-02-10-graph.webp',
  'timss4science-source-g4s-paper-02-15-graph.webp',
  'timss4science-source-g4s-paper-03-01-graph.webp',
  'timss4science-source-g4s-paper-03-06-graph.webp',
  'timss4science-source-g4s-paper-03-07-graph.webp',
  'timss4science-source-g4s-paper-03-10-graph.webp',
  'timss4science-source-g4s-paper-03-12-graph.webp',
  'timss4science-source-g4s-paper-04-01-graph.webp',
  'timss4science-source-g4s-paper-04-06-graph.webp',
  'timss4science-source-g4s-paper-05-03-graph.webp',
  'timss4science-source-g4s-paper-05-06-graph.webp',
  'timss4science-source-g4s-paper-05-07-graph.webp',
  'timss4science-source-g4s-timss-01-01-graph.webp',
  'timss4science-source-g4s-timss-01-02-graph.webp',
  'timss4science-source-g4s-timss-01-07-graph.webp',
  'timss4science-source-g4s-timss-01-08-graph.webp',
  'timss4science-source-g4s-timss-01-11-graph.webp',
  'timss4science-source-g4s-timss-01-15-graph.webp',
  'timss4science-source-g4s-timss-02-01-graph.webp',
  'timss4science-source-g4s-timss-03-02-graph.webp',
  'timss4science-source-g4s-timss-03-04-graph.webp',
  'timss4science-source-g4s-timss-03-08-graph.webp',
  'timss4science-source-g4s-timss-05-08-graph.webp',
  'timss4science-source-g4s-timss-05-11-graph.webp',
  'timss4science-source-g4s-timss-05-12-graph.webp',
  'timss4science-source-g4s-timss-06-01-graph.webp',
  'timss4science-source-g4s-timss-07-08-graph.webp',
  'timss4science-source-g4s-timss-07-10-graph.webp',
  'timss4science-source-g4s-timss-08-03-graph.webp',
  'timss4science-source-g4s-timss-10-01-graph.webp',
  'timss4science-source-g4s-timss-10-02-graph.webp',
  'timss4science-source-g4s-timss-10-04-graph.webp',
  'timss4science-source-g4s-timss-10-05-graph.webp',
  'timss4science-source-g4s-timss-10-11-graph.webp',
  'timss4science-source-g4s-timss-11-03-graph.webp',
  'timss4science-source-g4s-timss-11-04-graph.webp',
  'timss4science-source-g4s-timss-12-04-graph.webp',
  'timss4science-source-g4s-timss-12-06-graph.webp',
  'timss4science-source-g4s-timss-12-08-graph.webp',
  'timss8math-source-g8-digital-010-09-graph.webp',
  'timss8math-source-g8-digital-016-15-graph.webp',
  'timss8math-source-g8-digital-028-06-graph.webp',
  'timss8math-source-g8-digital-037-15-graph.webp',
  'timss8math-source-g8-digital-046-04-graph.webp',
  'timss8math-source-g8-digital-047-05-graph.webp',
  'timss8math-source-g8-digital-048-06-graph.webp',
  'timss8math-source-g8-digital-051-09-graph.webp',
  'timss8math-source-g8-digital-084-01-graph.webp',
  'timss8math-source-g8-digital-086-03-graph.webp',
  'timss8math-source-g8-digital-089-06-graph.webp',
  'timss8math-source-g8-digital-095-12-graph.webp',
  'timss8math-source-g8-digital-098-15-graph.webp',
  'timss8math-source-g8-digital-102-19-graph.webp',
  'timss8math-source-g8-digital-123-03-graph.webp',
  'timss8math-source-g8-digital-125-05-graph.webp',
  'timss8math-source-g8-digital-137-17-graph.webp',
  'timss8math-source-g8-digital-144-04-graph.webp',
  'timss8math-source-g8-digital-145-05-graph.webp',
  'timss8math-source-g8-digital-154-14-graph.webp',
  'timss8math-source-g8-digital-157-17-graph.webp',
  'timss8math-source-g8-digital-177-15-graph.webp',
  'timss8math-source-g8-digital-179-17-graph.webp',
  'timss8math-source-g8-digital-180-18-graph.webp',
  'timss8math-source-g8-digital-187-05-graph.webp',
  'timss8math-source-g8-digital-195-02-graph.webp',
  'timss8math-source-g8-digital-197-04-graph.webp',
  'timss8math-source-g8-digital-198-05-graph.webp',
  'timss8math-source-g8-digital-199-06-graph.webp',
  'timss8math-source-g8-digital-200-07-graph.webp',
  'timss8math-source-g8-digital-201-08-graph.webp',
  'timss8math-source-g8-digital-203-10-graph.webp',
  'timss8math-source-g8-digital-205-12-graph.webp',
  'timss8math-source-g8-digital-206-13-graph.webp',
  'timss8math-source-g8-digital-207-14-graph.webp',
  'timss8math-source-g8-digital-208-15-graph.webp',
  'timss8math-source-g8-digital-209-16-graph.webp',
  'timss8math-source-g8-digital-210-17-graph.webp',
  'timss8math-source-g8-digital-211-18-graph.webp',
  'timss8math-source-g8-digital-213-20-graph.webp',
  'timss8math-source-g8-digital-215-01-graph.webp',
  'timss8math-source-g8-digital-216-02-graph.webp',
  'timss8math-source-g8-digital-217-03-graph.webp',
  'timss8math-source-g8-digital-218-04-graph.webp',
  'timss8math-source-g8-digital-219-05-graph.webp',
  'timss8math-source-g8-digital-224-10-graph.webp',
  'timss8math-source-g8-digital-225-11-graph.webp',
  'timss8math-source-g8-digital-226-12-graph.webp',
  'timss8math-source-g8-digital-227-13-graph.webp',
  'timss8math-source-g8-digital-229-15-graph.webp',
  'timss8math-source-g8-digital-230-16-graph.webp',
  'timss8math-source-g8-digital-232-18-graph.webp',
  'timss8math-source-g8-digital-233-19-graph.webp',
  'timss8math-source-g8-digital-234-20-graph.webp',
  'timss8math-source-g8-enrichment-002-02-graph.webp',
  'timss8math-source-g8-enrichment-003-06-graph.webp',
  'timss8math-source-g8-enrichment-003-07-graph.webp',
  'timss8math-source-g8-enrichment-004-08-graph.webp',
  'timss8math-source-g8-enrichment-005-09-graph.webp',
  'timss8math-source-g8-enrichment-006-12-graph.webp',
  'timss8math-source-g8-enrichment-007-13-graph.webp',
  'timss8math-source-g8-enrichment-009-23-graph.webp',
  'timss8math-source-g8-enrichment-013-46-graph.webp',
  'timss8math-source-g8-enrichment-014-48-graph.webp',
  'timss8math-source-g8-enrichment-015-56-graph.webp',
  'timss8math-source-g8-enrichment-016-57-graph.webp',
  'timss8math-source-g8-enrichment-016-58-graph.webp',
  'timss8math-source-g8-enrichment-017-61-graph.webp',
  'timss8math-source-g8-enrichment-019-67-graph.webp',
  'timss8math-source-g8-enrichment-021-70-graph.webp',
  'timss8math-source-g8-enrichment-022-75-graph.webp',
  'timss8math-source-g8-enrichment-022-76-graph.webp',
  'timss8math-source-g8-enrichment-023-78-graph.webp',
  'timss8math-source-g8-enrichment-023-79-graph.webp',
  'timss8math-source-g8-enrichment-024-80-graph.webp',
  'timss8math-source-g8-enrichment-024-81-graph.webp',
  'timss8math-source-g8-enrichment-025-84-graph.webp',
  'timss8math-source-g8-enrichment-026-87-graph.webp',
  'timss8math-source-g8-enrichment-027-88-graph.webp',
  'timss8science-g7-22-3-graph.webp',
  'timss8science-source-guide-101-29-graph.webp',
  'timss8science-source-guide-102-32-graph.webp',
  'timss8science-source-guide-104-39-graph.webp',
  'timss8science-source-guide-29-6-graph.webp',
  'timss8science-source-guide-32-13-graph.webp',
  'timss8science-source-guide-34-17-graph.webp',
  'timss8science-source-guide-37-22-graph.webp',
  'timss8science-source-guide-38-24-graph.webp',
  'timss8science-source-guide-39-25-graph.webp',
  'timss8science-source-guide-40-28-graph.webp',
  'timss8science-source-guide-41-29-graph.webp',
  'timss8science-source-guide-42-30-graph.webp',
  'timss8science-source-guide-43-31-graph.webp',
  'timss8science-source-guide-44-34-graph.webp',
  'timss8science-source-guide-50-39-graph.webp',
  'timss8science-source-guide-52-45-graph.webp',
  'timss8science-source-guide-55-51-graph.webp',
  'timss8science-source-guide-56-52-graph.webp',
  'timss8science-source-guide-62-3-graph.webp',
  'timss8science-source-guide-63-5-graph.webp',
  'timss8science-source-guide-65-11-graph.webp',
  'timss8science-source-guide-98-23-graph.webp',
  'timss8science-source-guide-99-24-graph.webp',
  'timss8science-source-paper-15-1-graph.webp',
  'timss8science-source-paper-16-1-graph.webp',
  'timss8science-source-paper-16-2-graph.webp',
  'timss8science-source-paper-21-1-graph.webp',
  'timss8science-source-paper-21-3-graph.webp',
  'timss8science-source-paper-22-1-graph.webp',
  'timss8science-source-paper-26-1-graph.webp',
  'timss8science-source-paper-29-2-graph.webp',
  'timss8science-source-paper-30-1-graph.webp',
  'timss8science-source-paper-30-2-graph.webp',
  'timss8science-source-paper-30-3-graph.webp',
  'timss8science-source-paper-31-2-graph.webp',
  'timss8science-source-paper-31-3-graph.webp',
  'timss8science-source-paper-34-3-graph.webp',
  'timss8science-source-paper-35-3-graph.webp',
  'timss8science-source-paper-37-1-graph.webp',
  'timss8science-source-paper-39-2-graph.webp',
  'timss8science-source-paper-39-3-graph.webp',
  'timss8science-source-paper-40-2-graph.webp',
  'timss8science-source-paper-41-2-graph.webp',
  'timss8science-source-paper-43-2-graph.webp',
  'timss8science-source-paper-44-3-graph.webp',
  'timss8science-source-paper-45-2-graph.webp',
  'timss8science-source-paper-46-1-graph.webp',
].map(file=>'./assets/assessment-questions/'+file);
// Written simulations render the original question sheet, not just its graph.
const writtenSheets=[
  'timss4math-source-memo1-10',
  'timss4math-source-memo1-12',
  'timss4math-source-memo1-17',
  'timss4math-source-memo1-21',
  'timss4math-source-memo1-22',
  'timss4math-source-memo1-add-1',
  'timss4math-source-memo1-add-13',
  'timss4math-source-memo1-add-14',
  'timss4math-source-memo1-add-16',
  'timss4math-source-memo1-add-17',
  'timss4math-source-memo1-add-19',
  'timss4math-source-memo1-add-2',
  'timss4math-source-memo1-add-3',
  'timss4math-source-memo1-add-5',
  'timss4math-source-memo1-add-6',
  'timss4math-source-memo1-algebra-11',
  'timss4math-source-memo1-algebra-13',
  'timss4math-source-memo1-algebra-19',
  'timss4math-source-memo1-algebra-22',
  'timss4math-source-memo1-algebra-23',
  'timss4math-source-memo1-algebra-24',
  'timss4math-source-memo1-algebra-25',
  'timss4math-source-memo1-algebra-28',
  'timss4math-source-memo1-algebra-31',
  'timss4math-source-memo1-data-1',
  'timss4math-source-memo1-data-10',
  'timss4math-source-memo1-data-11',
  'timss4math-source-memo1-data-12',
  'timss4math-source-memo1-data-14',
  'timss4math-source-memo1-data-15',
  'timss4math-source-memo1-data-16',
  'timss4math-source-memo1-data-17',
  'timss4math-source-memo1-data-18',
  'timss4math-source-memo1-data-19',
  'timss4math-source-memo1-data-2',
  'timss4math-source-memo1-data-20',
  'timss4math-source-memo1-data-21',
  'timss4math-source-memo1-data-22',
  'timss4math-source-memo1-data-23',
  'timss4math-source-memo1-data-24',
  'timss4math-source-memo1-data-26',
  'timss4math-source-memo1-data-27',
  'timss4math-source-memo1-data-3',
  'timss4math-source-memo1-data-31',
  'timss4math-source-memo1-data-4',
  'timss4math-source-memo1-data-5',
  'timss4math-source-memo1-data-6',
  'timss4math-source-memo1-data-7',
  'timss4math-source-memo1-data-8',
  'timss4math-source-memo1-data-9',
  'timss4math-source-memo1-multiply-12',
  'timss4math-source-memo1-multiply-20',
  'timss4math-source-memo1-multiply-22',
  'timss4math-source-memo1-multiply-8',
  'timss4math-source-memo1-multiply-9',
  'timss4math-source-memo2-12',
  'timss4math-source-memo2-13',
  'timss4math-source-memo2-14',
  'timss4math-source-memo2-18',
  'timss4math-source-memo2-21',
  'timss4math-source-memo2-22',
  'timss4math-source-memo2-6',
  'timss4math-source-memo2-decimals-14',
  'timss4math-source-memo2-decimals-18',
  'timss4math-source-memo2-decimals-3',
  'timss4math-source-memo2-decimals-5',
  'timss4math-source-memo2-decimals-6',
  'timss4math-source-memo2-decimals-9',
  'timss4math-source-memo2-fractions-11',
  'timss4math-source-memo2-fractions-12',
  'timss4math-source-memo2-fractions-13',
  'timss4math-source-memo2-fractions-15',
  'timss4math-source-memo2-fractions-17',
  'timss4math-source-memo2-fractions-19',
  'timss4math-source-memo2-fractions-3',
  'timss4math-source-memo2-fractions-4',
  'timss4math-source-memo2-fractions-8',
  'timss4math-source-memo2-measure-10',
  'timss4math-source-memo2-measure-11',
  'timss4math-source-memo2-measure-14',
  'timss4math-source-memo2-measure-15',
  'timss4math-source-memo2-measure-16',
  'timss4math-source-memo2-measure-18',
  'timss4math-source-memo2-measure-21',
  'timss4math-source-memo2-measure-29',
  'timss4math-source-memo2-measure-30',
  'timss4math-source-memo2-measure-31',
  'timss4math-source-memo2-measure-33',
  'timss4math-source-memo2-measure-36',
  'timss4math-source-memo2-shapes-1',
  'timss4math-source-memo2-shapes-10',
  'timss4math-source-memo2-shapes-11',
  'timss4math-source-memo2-shapes-12',
  'timss4math-source-memo2-shapes-15',
  'timss4math-source-memo2-shapes-19',
  'timss4math-source-memo2-shapes-2',
  'timss4math-source-memo2-shapes-20',
  'timss4math-source-memo2-shapes-22',
  'timss4math-source-memo2-shapes-23',
  'timss4math-source-memo2-shapes-24',
  'timss4math-source-memo2-shapes-25',
  'timss4math-source-memo2-shapes-26',
  'timss4math-source-memo2-shapes-27',
  'timss4math-source-memo2-shapes-28',
  'timss4math-source-memo2-shapes-3',
  'timss4math-source-memo2-shapes-4',
  'timss4math-source-memo2-shapes-6',
  'timss4math-source-memo2-shapes-7',
  'timss4math-source-memo2-shapes-9',
  'timss4math-source-memo2-spatial-1',
  'timss4math-source-memo2-spatial-13',
  'timss4math-source-memo2-spatial-14',
  'timss4math-source-memo2-spatial-2',
  'timss4math-source-memo2-spatial-3',
  'timss4math-source-memo2-spatial-4',
  'timss4math-source-memo2-spatial-5',
  'timss4math-source-memo2-spatial-7',
  'timss4math-source-memo2-spatial-8',
  'timss4science-source-g4s-paper-01-01',
  'timss4science-source-g4s-paper-01-11',
  'timss4science-source-g4s-paper-01-15',
  'timss4science-source-g4s-paper-02-01',
  'timss4science-source-g4s-paper-02-06',
  'timss4science-source-g4s-paper-02-08',
  'timss4science-source-g4s-paper-02-09',
  'timss4science-source-g4s-paper-02-10',
  'timss4science-source-g4s-paper-02-11',
  'timss4science-source-g4s-paper-02-15',
  'timss4science-source-g4s-paper-03-03',
  'timss4science-source-g4s-paper-03-05',
  'timss4science-source-g4s-paper-03-07',
  'timss4science-source-g4s-paper-03-09',
  'timss4science-source-g4s-paper-03-11',
  'timss4science-source-g4s-paper-03-14',
  'timss4science-source-g4s-paper-04-07',
  'timss4science-source-g4s-paper-04-09',
  'timss4science-source-g4s-paper-04-14',
  'timss4science-source-g4s-paper-05-03',
  'timss4science-source-g4s-paper-05-08',
  'timss4science-source-g4s-paper-05-10',
  'timss4science-source-g4s-paper-05-14',
  'timss4science-source-g4s-paper-05-15',
  'timss4science-source-g4s-paper-06-02',
  'timss4science-source-g4s-paper-06-03',
  'timss4science-source-g4s-paper-06-06',
  'timss4science-source-g4s-paper-06-08',
  'timss4science-source-g4s-paper-06-09',
  'timss4science-source-g4s-paper-06-10',
  'timss4science-source-g4s-paper-06-13',
  'timss4science-source-g4s-paper-06-14',
  'timss4science-source-g4s-paper-06-15',
  'timss4science-source-g4s-timss-01-02',
  'timss4science-source-g4s-timss-01-04',
  'timss4science-source-g4s-timss-01-05',
  'timss4science-source-g4s-timss-01-06',
  'timss4science-source-g4s-timss-01-09',
  'timss4science-source-g4s-timss-01-10',
  'timss4science-source-g4s-timss-01-12',
  'timss4science-source-g4s-timss-01-13',
  'timss4science-source-g4s-timss-01-15',
  'timss4science-source-g4s-timss-01-22',
  'timss4science-source-g4s-timss-01-24',
  'timss4science-source-g4s-timss-01-25',
  'timss4science-source-g4s-timss-01-26',
  'timss4science-source-g4s-timss-01-27',
  'timss4science-source-g4s-timss-01-28',
  'timss4science-source-g4s-timss-01-29',
  'timss4science-source-g4s-timss-02-01',
  'timss4science-source-g4s-timss-02-02',
  'timss4science-source-g4s-timss-02-03',
  'timss4science-source-g4s-timss-02-04',
  'timss4science-source-g4s-timss-03-08',
  'timss4science-source-g4s-timss-03-09',
  'timss4science-source-g4s-timss-04-04',
  'timss4science-source-g4s-timss-04-06',
  'timss4science-source-g4s-timss-05-11',
  'timss4science-source-g4s-timss-05-12',
  'timss4science-source-g4s-timss-06-02',
  'timss4science-source-g4s-timss-06-03',
  'timss4science-source-g4s-timss-06-04',
  'timss4science-source-g4s-timss-06-06',
  'timss4science-source-g4s-timss-06-08',
  'timss4science-source-g4s-timss-06-12',
  'timss4science-source-g4s-timss-07-01',
  'timss4science-source-g4s-timss-07-06',
  'timss4science-source-g4s-timss-07-07',
  'timss4science-source-g4s-timss-07-11',
  'timss4science-source-g4s-timss-09-02',
  'timss4science-source-g4s-timss-09-05',
  'timss4science-source-g4s-timss-10-03',
  'timss4science-source-g4s-timss-10-06',
  'timss4science-source-g4s-timss-10-09',
  'timss4science-source-g4s-timss-10-13',
  'timss4science-source-g4s-timss-10-19',
  'timss4science-source-g4s-timss-10-20',
  'timss4science-source-g4s-timss-11-03',
  'timss4science-source-g4s-timss-11-05',
  'timss4science-source-g4s-timss-11-07',
  'timss4science-source-g4s-timss-12-01',
  'timss4science-source-g4s-timss-12-02',
  'timss4science-source-g4s-timss-12-08',
  'timss8math-source-g8-enrichment-003-06',
  'timss8math-source-g8-enrichment-003-07',
  'timss8math-source-g8-enrichment-006-12',
  'timss8math-source-g8-enrichment-008-14',
  'timss8math-source-g8-enrichment-008-15',
  'timss8math-source-g8-enrichment-008-16',
  'timss8math-source-g8-enrichment-008-17',
  'timss8math-source-g8-enrichment-009-20',
  'timss8math-source-g8-enrichment-009-23',
  'timss8math-source-g8-enrichment-010-26',
  'timss8math-source-g8-enrichment-010-27',
  'timss8math-source-g8-enrichment-011-31',
  'timss8math-source-g8-enrichment-012-35',
  'timss8math-source-g8-enrichment-012-36',
  'timss8math-source-g8-enrichment-012-37',
  'timss8math-source-g8-enrichment-012-43',
  'timss8math-source-g8-enrichment-013-46',
  'timss8math-source-g8-enrichment-014-50',
  'timss8math-source-g8-enrichment-015-55',
  'timss8math-source-g8-enrichment-015-56',
  'timss8math-source-g8-enrichment-016-58',
  'timss8math-source-g8-enrichment-017-61',
  'timss8math-source-g8-enrichment-017-62',
  'timss8math-source-g8-enrichment-018-63',
  'timss8math-source-g8-enrichment-018-64',
  'timss8math-source-g8-enrichment-019-67',
  'timss8math-source-g8-enrichment-020-68',
  'timss8math-source-g8-enrichment-021-70',
  'timss8math-source-g8-enrichment-021-72',
  'timss8math-source-g8-enrichment-021-73',
  'timss8math-source-g8-enrichment-022-75',
  'timss8math-source-g8-enrichment-023-78',
  'timss8math-source-g8-enrichment-024-80',
  'timss8math-source-g8-enrichment-024-81',
  'timss8math-source-g8-enrichment-025-82',
  'timss8math-source-g8-enrichment-025-83',
  'timss8math-source-g8-enrichment-025-84',
  'timss8math-source-g8-enrichment-026-85',
  'timss8math-source-g8-enrichment-026-86',
  'timss8math-source-g8-enrichment-026-87',
  'timss8math-source-g8-enrichment-028-91',
  'timss8math-source-g8-enrichment-029-95',
  'timss8math-source-g8-enrichment-029-96',
  'timss8math-source-g8-enrichment-029-99',
  'timss8science-source-guide-105-42',
  'timss8science-source-guide-11-13',
  'timss8science-source-guide-12-14',
  'timss8science-source-guide-12-16',
  'timss8science-source-guide-13-17',
  'timss8science-source-guide-20-31',
  'timss8science-source-guide-29-7',
  'timss8science-source-guide-31-10',
  'timss8science-source-guide-32-12',
  'timss8science-source-guide-34-17',
  'timss8science-source-guide-35-19',
  'timss8science-source-guide-36-20',
  'timss8science-source-guide-36-21',
  'timss8science-source-guide-41-29',
  'timss8science-source-guide-42-30',
  'timss8science-source-guide-43-32',
  'timss8science-source-guide-52-44',
  'timss8science-source-guide-55-51',
  'timss8science-source-guide-56-52',
  'timss8science-source-guide-63-6',
  'timss8science-source-guide-63-7',
  'timss8science-source-guide-67-17',
  'timss8science-source-guide-67-18',
  'timss8science-source-guide-7-6',
  'timss8science-source-guide-79-40',
  'timss8science-source-guide-79-42',
  'timss8science-source-guide-8-9',
  'timss8science-source-guide-82-49',
  'timss8science-source-guide-97-19',
  'timss8science-source-paper-10-2',
  'timss8science-source-paper-11-1',
  'timss8science-source-paper-12-1',
  'timss8science-source-paper-14-1',
  'timss8science-source-paper-15-1',
  'timss8science-source-paper-17-2',
  'timss8science-source-paper-18-1',
  'timss8science-source-paper-2-2',
  'timss8science-source-paper-20-1',
  'timss8science-source-paper-20-2',
  'timss8science-source-paper-21-1',
  'timss8science-source-paper-21-2',
  'timss8science-source-paper-22-1',
  'timss8science-source-paper-22-2',
  'timss8science-source-paper-22-3',
  'timss8science-source-paper-23-2',
  'timss8science-source-paper-23-4',
  'timss8science-source-paper-24-3',
  'timss8science-source-paper-25-1',
  'timss8science-source-paper-25-2',
  'timss8science-source-paper-26-1',
  'timss8science-source-paper-26-2',
  'timss8science-source-paper-28-1',
  'timss8science-source-paper-28-2',
  'timss8science-source-paper-29-1',
  'timss8science-source-paper-30-1',
  'timss8science-source-paper-30-3',
  'timss8science-source-paper-31-1',
  'timss8science-source-paper-31-2',
  'timss8science-source-paper-31-3',
  'timss8science-source-paper-32-1',
  'timss8science-source-paper-32-3',
  'timss8science-source-paper-33-3',
  'timss8science-source-paper-34-1',
  'timss8science-source-paper-34-2',
  'timss8science-source-paper-35-2',
  'timss8science-source-paper-35-3',
  'timss8science-source-paper-36-3',
  'timss8science-source-paper-37-3',
  'timss8science-source-paper-38-1',
  'timss8science-source-paper-38-2',
  'timss8science-source-paper-4-1',
  'timss8science-source-paper-40-2',
  'timss8science-source-paper-40-3',
  'timss8science-source-paper-42-1',
  'timss8science-source-paper-43-2',
  'timss8science-source-paper-44-1',
  'timss8science-source-paper-44-3',
  'timss8science-source-paper-46-1',
  'timss8science-source-paper-46-2',
  'timss8science-source-paper-5-1',
  'timss8science-source-paper-5-2',
  'timss8science-source-paper-6-2',
  'timss8science-source-paper-8-2',
  'timss8science-source-paper-9-3'
].map(id=>'./assets/assessment-questions/'+id+'.webp');
const prefix='qabas:'+self.registration.scope+':';
const cacheName=prefix+version;
const paths=["./qabas-visual-v2.css?v=1","./qabas-visual-v2.js?v=1","./qabas-role-ui.js?v=visual-v2","./assets/visual-v2/icons/assessment.webp","./assets/visual-v2/icons/microscope.webp","./assets/visual-v2/icons/science.webp","./assets/visual-v2/icons/awards.webp","./assets/visual-v2/icons/progress.webp","./assets/visual-v2/icons/classes.webp","./assets/visual-v2/icons/math.webp","./assets/visual-v2/icons/reports.webp","./assets/visual-v2/icons/privacy.webp","./assets/visual-v2/icons/question-bank.webp","./assets/visual-v2/icons/lessons.webp","./assets/visual-v2/icons/daily.webp","./assets/visual-v2/icons/labs.webp","./assets/visual-v2/icons/diagnostic.webp","./assets/visual-v2/icons/family.webp","./assets/visual-v2/icons/games.webp","./assets/visual-v2/mascot/encourage.webp","./assets/visual-v2/mascot/explain.webp","./assets/visual-v2/mascot/celebrate.webp","./assets/visual-v2/mascot/organise.webp","./assets/visual-v2/mascot/game.webp","./assets/visual-v2/mascot/analyse.webp","./assets/visual-v2/mascot/read.webp","./assets/visual-v2/mascot/think.webp","./assets/visual-v2/mascot/explore.webp","./assets/visual-v2/mascot/experiment.webp","./assets/visual-v2/mascot/welcome.webp","./assets/visual-v2/mascot/family.webp",'./qabas-action-dialog.css','./qabas-action-dialog.js','./','./qabas-icons.js?v=actions','./qabas-icons.css?v=teacher-role','./icons/qabas-icon-family.webp','./icons/teacher-role.webp','./index.html','./assessment-official-sources.js?v=verified-items','./institution.html','./institution.js?v=actions','./institution.css?v=footer', './qabas-floating-navigation.css','./qabas-floating-navigation.js',
  './qabas-navigation.js','./qabas-question-source.css','./qabas-question-source.js?v=verified-items','./qabas-question-view.css','./qabas-question-view.js','./qabas-question-instructions.js','./qabas-learning-feedback.js','./qabas-question-visuals.css','./qabas-question-visuals.js?v=actions','./qabas-media-layout.js','./qabas-question-display-marks.js','./qabas-mastery.js?v=exam-finish','./qabas-mastery.js?v=training-plan','./qabas-diagnostics.js?v=actions','./qabas-diagnostics.css?v=training-plan','./qabas-print.css?v=table-colors','./qabas-print.css?v=training-plan','./qabas-footer.js?v=educational-output','./qabas-theme.js?v=role-home','./qabas-theme.css','./qabas-text.js','./qabas-text.js?v=numeric-grading','./qabas-practice-cycle.js','./qabas-roles.css?v=ux','./qabas-roles.css?v=mastery-card','./qabas-cards.css','./qabas-cards.css?v=vision-page','./qabas-pdf-name.js?v=filenames','./qabas-document.js?v=actions','./qabas-document.css?v=student-identity','./qabas-print-game.js?v=table-colors','./icons/timss-2027.webp','./offline.html','./manifest.webmanifest','./icons/qabas-print-mark.svg','./games/number-treasures.html','./games/play-runtime.js','./games/play-runtime.css','./games/game-header.css','./qabas-science-games.js?v=play-repair','./games/science.css?v=play-repair',
  './icons/pwa/favicon-16.png','./icons/pwa/favicon-32.png','./icons/pwa/qabas-app-180.png','./icons/pwa/qabas-app-192.png','./icons/pwa/qabas-app-512.png','./icons/pwa/qabas-app-maskable-512.png',
  './icons/role-teacher.svg','./icons/role-parent.svg','./icons/role-student.svg','./icons/learning-companion.svg',
  './icons/map-teacher-tools.svg','./icons/map-vision.svg','./icons/map-grade-four.svg',
  './icons/map-timss.svg','./icons/map-grade-eight.svg','./icons/map-teacher-guide.svg',
  './games/bahrain-knowledge-drive.html','./qabas-icons.js?v=drive-resume','./games/drive-audio.js?v=drive-resume','./games/drive-session.js?v=drive-resume','./qabas-science-games.js?v=drive-resume','./qabas-progress-data.js?v=drive-resume','./qabas-install.js?v=card-layout','./qabas-install.css',
  './docs/curriculum-icon-gallery.html','./docs/curriculum-icon-audit.json','./labs/identity.js','./labs/models.mjs','./labs/catalog.mjs','./labs/comparison.mjs','./labs/evidence.mjs','./labs/review.mjs?v=game-classification','./labs/report.mjs?v=axes','./labs/report-model.mjs','./labs/report.css?v=live-labs','./labs/visuals.mjs','./labs/prism.mjs','./labs/learn.mjs','./labs/expansion-content.mjs','./labs/expansion-lessons.mjs','./labs/expansion-models.mjs','./labs/expansion-visuals.mjs','./labs/review.css','./labs/spatial-models.mjs','./labs/spatial-view.mjs','./labs/spatial-renderer.mjs','./labs/spatial-turtle.mjs','./labs/oxygen-route.mjs',
  './labs/science-photos/marsh.webp','./labs/science-photos/wetland-stages.webp','./labs/science-photos/turtle.webp','./labs/science-photos/seastar.webp','./labs/science-photos/mushroom.webp','./labs/science-photos/fossil.webp','./labs/anatomy/digestive.svg','./labs/anatomy/ages.webp','./labs/anatomy/systems.webp','./labs/anatomy/nutrition.webp','./labs/planet-photos/polar-model.webp','./labs/cell-photos/leaf.webp','./labs/cell-photos/cheek.webp',
  './labs/science-photos/meniscus.webp','./labs/science-photos/indicator.webp','./labs/science-photos/convex.webp',
  './labs/planet-photos/sun.webp','./labs/planet-photos/mercury.webp','./labs/planet-photos/venus.webp','./labs/planet-photos/earth.webp','./labs/planet-photos/mars.webp','./labs/planet-photos/jupiter.webp','./labs/planet-photos/saturn.webp','./labs/planet-photos/uranus.webp','./labs/planet-photos/neptune.webp',
  './qabas-progress-data.js?v=live-labs','./qabas-progress-view.js?v=actions','./qabas-progress.css','./qabas-family.js?v=actions','./qabas-science-games.js?v=actions','./games/science-bank.js?v=science-games','./games/science.css?v=science-games','./qabas-family.css?v=table-colors','./icons/qabas-curriculum-units.webp',
  './qabas-local-profile.mjs','./qabas-local-profile.css','./qabas-profile-achievements.js',
  './qabas-avatar-library.mjs','./assets/visual-v2/avatars/school.webp','./assets/visual-v2/avatars/heritage.webp',
  './assets/visual-v2/avatars/grade-4.webp','./assets/visual-v2/avatars/grade-8.webp',
  './assets/visual-v2/avatars/grade-4-hd-small.webp','./assets/visual-v2/avatars/grade-4-hd-medium.webp','./assets/visual-v2/avatars/grade-4-hd-large.webp',
  './assets/visual-v2/avatars/grade-8-hd-small.webp','./assets/visual-v2/avatars/grade-8-hd-medium.webp','./assets/visual-v2/avatars/grade-8-hd-large.webp',
  './assets/visual-v2/avatars/heritage-hd-small.webp','./assets/visual-v2/avatars/heritage-hd-medium.webp','./assets/visual-v2/avatars/heritage-hd-large.webp',
  './assets/visual-v2/achievement-badges/approval-sheet.webp','./assets/visual-v2/achievement-badges/bahrain-flag-preview.webp',
  './qabas-report-pdf.js?v=documents','./qabas-report-pdf.js?v=training-plan','./qabas-print.js?v=documents',
  './qabas-question-source.js','./qabas-mastery.js?v=cognitive-performance','./qabas-progress-data.js?v=cognitive-performance',
  './qabas-vector-pdf.js?v=documents','./vendor/educational-pdf/pdfkit.js','./vendor/educational-pdf/bidi.js',
  './vendor/educational-pdf/svg-to-pdfkit.js','./fonts/NotoSansSymbols2-PDF.ttf',
  './vendor/educational-pdf/harfbuzz-module.js?defer=1','./vendor/educational-pdf/harfbuzz.js','./vendor/educational-pdf/harfbuzz.wasm',
  './fonts/pdf/PlexBody.ttf','./fonts/pdf/PlexStrong.ttf','./fonts/pdf/KufiHeading.ttf',
  './qabas-privacy-data.js?v=mastery','./qabas-privacy.js?v=actions','./qabas-privacy.css?v=simple-privacy',
  "./fonts/fonts.css","./fonts/ibm-plex-sans-arabic-arabic-400.woff2","./fonts/ibm-plex-sans-arabic-arabic-500.woff2","./fonts/ibm-plex-sans-arabic-arabic-600.woff2","./fonts/ibm-plex-sans-arabic-arabic-700.woff2","./fonts/ibm-plex-sans-arabic-latin-400.woff2","./fonts/ibm-plex-sans-arabic-latin-500.woff2","./fonts/ibm-plex-sans-arabic-latin-600.woff2","./fonts/ibm-plex-sans-arabic-latin-700.woff2","./fonts/ibm-plex-sans-arabic-latin-ext-400.woff2","./fonts/ibm-plex-sans-arabic-latin-ext-500.woff2","./fonts/ibm-plex-sans-arabic-latin-ext-600.woff2","./fonts/ibm-plex-sans-arabic-latin-ext-700.woff2","./fonts/ibm-plex-sans-latin-400.woff2","./fonts/ibm-plex-sans-latin-ext-400.woff2","./fonts/noto-kufi-arabic-arabic-600.woff2","./fonts/noto-kufi-arabic-latin-600.woff2","./fonts/noto-kufi-arabic-latin-ext-600.woff2"];
paths.push(
  './qabas-roles.js?v=home-priorities','./qabas-role-ui.js?v=home-priorities','./qabas-roles.css?v=home-priorities',
  './qabas-family.js?v=home-priorities','./qabas-family.css?v=role-journeys','./qabas-class-report-ui.js?v=student-identity','./qabas-class-reports.css?v=role-journeys',
  './qabas-report.js?v=footer-report','./qabas-report.css?v=footer-report','./qabas-roles.js?v=footer-report',
  './qabas-role-ui.js?v=footer-report','./qabas-footer.css?v=footer-report',
  './labs/card-icons.mjs','./labs/curriculum-alignment.mjs','./labs/direct-tools.mjs','./labs/lab-identity.mjs',
  './labs/lab-sound.mjs','./labs/living-lab.mjs','./labs/motion-timeline.mjs','./labs/report.mjs?v=live-labs','./labs/inference-domain.mjs','./labs/review.css?v=live-labs',
  './labs/review.mjs','./labs/scene-update.mjs','./labs/science-photos/elodea-water.webp','./labs/water-lab.mjs',
  './labs/water-state.mjs','./labs/wave-motion.mjs','./qabas-approved-extra-math-items.js','./qabas-approved-textbook-science-items.js',
  './qabas-mastery.js?v=qualified-progress','./qabas-class-progress.js?v=intervention-followup','./qabas-class-progress-view.js?v=intervention-followup',
  './qabas-report-transfer.js?v=pending-match','./qabas-report-export.js?v=qualified-progress',
  './qabas-class-reports.js?v=pending-match','./qabas-class-report-ui.js?v=intervention-followup','./qabas-class-reports.css?v=intervention-followup',
  './vendor/pdf-reader/pdf.min.mjs','./vendor/pdf-reader/pdf.worker.min.mjs','./qabas-report-pdf.js?v=class-reports',
  './qabas-report-transfer.js?v=class-reports','./qabas-report-export.js?v=class-reports',
  './qabas-report-pdf.js?v=qualified-progress','./qabas-vector-pdf.js?v=qualified-progress','./qabas-vector-pdf.js?v=class-reports','./qabas-print-game.js?v=student-identity','./qabas-family.js?v=class-reports',
  './labs/review.mjs?v=class-reports','./labs/report.mjs?v=class-reports',
  './qabas-cards.css?v=card-layout','./qabas-document.js?v=student-identity','./qabas-educational-sources.js','./qabas-family.js?v=path-priorities',
  './qabas-g4-algebra-reference-items.js','./qabas-g4-data-reference-items.js','./qabas-g4-multiplication-reference-items.js','./qabas-g4-science-reference-items.js',
  './qabas-g7-reference-items.js','./qabas-icons.css?v=lab-cards','./qabas-icons.js?v=lab-cards','./qabas-pdf-name.js?v=student-identity',
  './qabas-question-source.css?v=unified-sources','./qabas-question-source.js?v=unified-sources','./qabas-report-pdf.js?v=unified-sources','./qabas-reviewed-source-items.js'
);
paths.push('./qabas-progress-report.js','./qabas-print.js?v=journey-report','./qabas-print.css?v=journey-report',
  './qabas-report-pdf.js?v=journey-report','./qabas-document.js?v=journey-report','./qabas-family.js?v=journey-report','./qabas-family.css?v=journey-report');
paths.push('./qabas-cards.css?v=progress-layout','./qabas-diagnostics.js?v=progress-layout','./qabas-family.css?v=progress-layout','./qabas-progress-report.js?v=progress-layout');
paths.push('./qabas-cards.css?v=bank-hierarchy','./qabas-theme.css?v=bank-hierarchy');
paths.push('./qabas-cards.css?v=balanced-cards','./qabas-family.css?v=balanced-cards','./qabas-progress-report.js?v=balanced-cards',
  './labs/review.css?v=balanced-cards','./labs/review.mjs?v=navigation-restoration','./qabas-diagnostics.css?v=balanced-cards');
paths.push('./qabas-roles.js?v=daily-copy','./qabas-cards.css?v=route-pairs');
paths.push('./qabas-icons.js?v=subject-icons','./qabas-family.js?v=subject-icons');
paths.push('./qabas-diagnostics.css?v=mastery-map','./qabas-roles.js?v=mastery-map');
paths.push('./qabas-diagnostics.js?v=workspace','./qabas-diagnostics.css?v=workspace');
paths.push('./qabas-roles.js?v=family-dashboard','./qabas-family.js?v=family-dashboard','./qabas-family.css?v=family-dashboard','./qabas-cards.css?v=family-dashboard','./qabas-diagnostics.js?v=family-dashboard');
paths.push('./qabas-roles.js?v=teacher-navigation','./qabas-role-ui.js?v=teacher-navigation','./qabas-roles.css?v=teacher-navigation');
paths.push('./qabas-curriculum-icons.js','./icons/qabas-topic-icons.webp',
  './qabas-icons.js?v=curriculum-icons','./qabas-icons.css?v=curriculum-icons','./qabas-diagnostics.js?v=semantic-icons',
  './qabas-diagnostics.css?v=curriculum-icons','./qabas-family.js?v=curriculum-icons','./qabas-roles.js?v=curriculum-icons',
  './qabas-progress-report.js?v=curriculum-icons','./labs/review.mjs?v=curriculum-icons','./labs/card-icons.mjs?v=curriculum-icons');
paths.push('./qabas-choices.js?v=choice-circles','./qabas-choices.css?v=choice-circles',
  './qabas-report.css?v=choice-circles','./qabas-report.js?v=choice-circles','./qabas-report-pdf.js?v=choice-circles',
  './qabas-vector-pdf.js?v=choice-circles','./qabas-print-game.js?v=choice-circles');
paths.push('./qabas-curriculum-art.js?v=semantic-icons','./qabas-curriculum-icons.js?v=semantic-icons',
  './qabas-icons.js?v=semantic-icons','./qabas-icons.css?v=semantic-icons','./qabas-progress-report.js?v=semantic-icons',
  './labs/review.mjs?v=semantic-icons','./labs/review.mjs?v=water-card','./labs/card-icons.mjs?v=semantic-icons','./labs/lab-identity.mjs?v=semantic-icons');
paths.push('./qabas-question-view.js?v=answer-slots','./qabas-question-view.css?v=answer-slots',
  './qabas-report-pdf.js?v=answer-slots','./qabas-vector-pdf.js?v=answer-slots',
  './qabas-print-game.js?v=answer-slots','./qabas-report.js?v=answer-slots');
paths.push('./qabas-question-view.js?v=arithmetic-order','./qabas-question-view.css?v=arithmetic-order');
paths.push('./qabas-report-pdf.js?v=svg-labels','./qabas-vector-pdf.js?v=svg-labels');
paths.push('./assessment-official-sources.js?v=clean-crops','./labs/review.css?v=clean-crops',...assessmentQuestionGraphs,...writtenSheets);
paths.push('./qabas-cards.css?v=ordered-card-grid','./labs/review.css?v=ordered-card-grid','./labs/review.mjs?v=ordered-card-grid');
paths.push('./qabas-diagnostics.css?v=companion-directory','./labs/review.mjs?v=companion-directory',
  './qabas-learn-master.js?v=companion-directory');
paths.push('./qabas-learn-master.css?v=learning-journey','./qabas-learn-master.js?v=learning-journey');
paths.push('./qabas-learn-master.js?v=place-value','./qabas-question-view.js?v=place-value','./qabas-question-view.css?v=place-value',
  './qabas-report-pdf.js?v=place-value','./qabas-vector-pdf.js?v=place-value');
paths.push('./qabas-learn-master.js?v=arabic-labels','./qabas-question-visuals.js?v=arabic-labels','./qabas-report-pdf.js?v=arabic-labels',
  './qabas-vector-pdf.js?v=arabic-labels','./vendor/educational-pdf/svg-to-pdfkit.js?v=arabic-labels');
paths.push('./qabas-icons.js?v=functional-actions','./qabas-action-dialog.js?v=functional-actions',
  './qabas-action-dialog.css?v=functional-actions','./qabas-question-view.js?v=functional-actions','./qabas-document.js?v=functional-actions');
paths.push('./qabas-icons.js?v=session-icons','./qabas-action-dialog.js?v=session-icons');
paths.push('./qabas-action-dialog.js?v=direct-session-controls','./qabas-action-dialog.css?v=direct-session-controls');
paths.push('./qabas-learn-master.js?v=learning-evidence','./qabas-learn-master.css?v=learning-evidence');
paths.push(...['math4','math8','science4','science8'].map(name=>'./timss-sim/banks/'+name+'.mjs'));
paths.push('./timss-sim/released-numbers.mjs','./timss-sim/blueprint-data.mjs','./timss-sim/review-forms.mjs','./timss-sim/teacher-review.mjs','./timss-sim/local-review.mjs','./timss-sim/official.mjs','./timss-sim/devices.mjs','./timss-sim/workshop.mjs','./timss-sim/banks/previous.mjs','./timss-sim/session.mjs','./timss-sim/view.mjs','./timss-sim/assessment.mjs','./timss-sim/rubric.mjs','./timss-sim/practice.mjs','./timss-sim/reports.mjs','./timss-sim/view.css');
paths.push('./qabas-study-plan.js','./qabas-family.js?v=learning-evidence','./qabas-diagnostics.js?v=learning-evidence','./qabas-diagnostics.css?v=learning-evidence');
paths.push('./qabas-diagnostics.css?v=lesson-groups');
paths.push('./qabas-diagnostics.css?v=lesson-section-cards');
paths.push('./qabas-visual-v2.css?v=coverage','./qabas-visual-v2.js?v=coverage');
paths.push('./assets/visual-v2/places/bahrain-fort.webp','./labs/review.mjs?v=visual-v2');
paths.push('./qabas-visual-v2.css?v=visual-v3','./qabas-visual-v2.js?v=visual-v3','./qabas-diagnostics.js?v=visual-v3',
  './qabas-learn-master.js?v=visual-v3','./labs/review.mjs?v=visual-v3');
paths.push('./qabas-visual-v2.css?v=learning-v4','./qabas-family.js?v=learning-v4','./qabas-study-plan.js?v=learning-v4',
  './qabas-class-progress-view.js?v=learning-v4','./qabas-class-report-ui.js?v=learning-v4','./qabas-mastery.js?v=learning-v4');
paths.push('./games/scenery.js','./assets/visual-v2/places/pearling-coast.webp','./assets/visual-v2/mascot/reviewing.webp');
paths.push('./games/game-intro.css','./assets/visual-v2/mascot/driver.webp','./assets/visual-v2/mascot/treasure.webp',
  './assets/visual-v2/game-stages/drive-2.webp','./assets/visual-v2/game-stages/drive-4.webp',
  './assets/visual-v2/game-stages/drive-5.webp','./assets/visual-v2/game-stages/drive-6.webp',
  './assets/visual-v2/game-stages/treasures-2.webp','./assets/visual-v2/game-stages/treasures-4.webp',
  './assets/visual-v2/game-stages/treasures-5.webp','./assets/visual-v2/game-stages/treasures-6.webp');
paths.push('./qabas-activity-focus.js','./labs/review.mjs?v=learning-integration','./qabas-print-game.js?v=learning-integration');
paths.push('./qabas-learn-master.js?v=lesson-concepts','./qabas-diagnostics.css?v=lesson-concepts','./qabas-learn-master.css?v=concept-contrast');
paths.push('./qabas-action-dialog.js?v=single-action-icon','./qabas-action-dialog.css?v=single-action-icon',
  './qabas-role-ui.js?v=single-action-icon','./qabas-roles.css?v=single-action-icon');
paths.push('./qabas-curriculum-directory.js?v=visual-system','./qabas-curriculum-directory.css?v=visual-system',
  './qabas-cards.css?v=visual-system','./qabas-diagnostics.css?v=visual-system',
  './qabas-diagnostics.js?v=visual-system','./qabas-learn-master.js?v=visual-system','./qabas-learn-master.css?v=visual-system');
paths.push('./qabas-curriculum-directory.js','./qabas-curriculum-directory.css','./qabas-diagnostics.css?v=shared-directory',
  './qabas-action-dialog.js?v=shared-directory','./labs/review.css?v=shared-directory','./labs/review.mjs?v=shared-directory');
paths.push('./qabas-phone-layout.css');
paths.push('./qabas-digital-assessment.css','./qabas-digital-assessment.js','./qabas-digital-items.js');
paths.push('./qabas-bahrain-welcome.css','./assets/visual-v2/welcome/pearling-coast.webp',
  './assets/visual-v2/welcome/pearling-panorama.webp','./assets/visual-v2/welcome/manama-panorama.webp',
  './assets/visual-v2/welcome/muharraq-panorama.webp');
paths.push('./qabas-achievement-art.css',...['pearling-knowledge','discovery-compass','qabas-flame',
  'excellence-summit','ambition-sail'].map(name=>'./assets/visual-v2/achievement-badges/'+name+'.webp'));
paths.push('./qabas-phase-3-cards.css',...['knowledge-drive','treasure-adventure','star-round',
  'reports-import','family-report'].map(name=>'./assets/visual-v2/phase-3-cards/'+name+'.webp'));
paths.push('./qabas-learn-master.css?v=lesson-library','./qabas-learn-master-lessons.js?v=lesson-library-batch-06','./qabas-learn-master.js?v=lesson-library-batch-06',
  './qabas-print.js?v=summary-cards','./qabas-report-pdf.js?v=summary-cards','./qabas-report-pdf.js?v=lesson-library-batch-04',
  './qabas-diagnostics.js?v=learn-master','./qabas-privacy-data.js?v=learn-master','./qabas-family.js?v=learn-master');
// Use the same release URLs for the cold page and the offline installer.
paths.push(...['review.css','review.mjs','visuals.mjs','expansion-visuals.mjs','living-lab.mjs',
  'science-photos/fossil.webp','science-photos/seastar.webp','planet-photos/neptune.webp']
  .map(file=>'./labs/'+file+'?v=media9'));
paths.push(...['curriculum-alignment.mjs','evidence.mjs','expansion-content.mjs',
  'expansion-models.mjs','expansion-visuals.mjs','review.css'].map(file=>'./labs/'+file+'?v=leaf10'));
const assets=new Set(paths.map(path=>new URL(path,self.registration.scope).href));
for(const file of ['qabas-class-progress.js','qabas-class-progress-view.js','qabas-class-report-ui.js','qabas-class-reports.js','qabas-class-reports.css','qabas-family.js']){
  assets.add(new URL(file+'?v=impact-v7-report',self.registration.scope).href);
}
assets.add(new URL('docs/qabas-v7-field-kit.html',self.registration.scope).href);
assets.add(new URL('institution.js?v=institution-v10',self.registration.scope).href);
assets.add(new URL('qabas-science-games.js?v=touch-guide',self.registration.scope).href);
assets.add(new URL('games/play-runtime.css?v=touch-guide',self.registration.scope).href);
assets.add(new URL('qabas-learn-master.css?v=rounding-contrast',self.registration.scope).href);
assets.add(new URL('qabas-learn-master.css?v=visual-curriculum',self.registration.scope).href);
for(const entry of ['qabas-report.js?v=field-v9','qabas-school-guide.js?v=field-v9',
  'docs/qabas-v9-field-kit.html','docs/QABAS-FIELD-PILOT-V9-AR.md']){
  assets.add(new URL(entry,self.registration.scope).href);
}
for(const file of ['qabas-navigation.js','qabas-roles.js','qabas-family.js','qabas-family.css','qabas-class-progress.js',
  'qabas-class-report-ui.js','qabas-school-guide.js','qabas-curriculum-directory.js','labs/review.mjs']){
  assets.add(new URL(file+'?v=quality-v8',self.registration.scope).href);
}
for(const file of ['qabas-roles.js','qabas-role-ui.js','qabas-school-guide.js','qabas-privacy.js','qabas-cards.css','qabas-report-transfer.js']){
  assets.add(new URL(file+'?v=readiness-v6',self.registration.scope).href);
}
for(const path of ['student.jpg','teacher.jpg','parent.jpg']){
  assets.add(new URL('assets/school-guides/'+path,self.registration.scope).href);
}
assets.add(new URL('docs/QABAS-SCHOOL-PLAYBOOK-AR.md',self.registration.scope).href);
for(const file of ['pdf.min.mjs','pdf.worker.min.mjs']){
  assets.add(new URL('vendor/pdf-reader/'+file+'?v=6.2.108',self.registration.scope).href);
}
assets.add(new URL('icons/bahrain-official-crest.webp',self.registration.scope).href);
for(const file of ['qabas-navigation.js','qabas-cards.css','qabas-family.js','qabas-class-report-ui.js','qabas-role-ui.js',
  'qabas-theme.js','qabas-theme.css']){
  assets.add(new URL(file+'?v=quality-v5',self.registration.scope).href);
}
// Visual-only lesson modules are precached; no audio dependency or external media.
for(const file of ['player.mjs','scene-art.mjs','catalog.mjs','review-refinements.mjs','pilot-data.mjs','silent-data.mjs','science-data.mjs','math-layout.mjs','batch-math.mjs','batch-science.mjs','batch-arithmetic.mjs','batch-geometry.mjs','batch-fractions.mjs','batch-grade4-science.mjs','batch-grade8-science.mjs','batch-grade8-rational.mjs','batch-grade8-roots.mjs','batch-grade8-ratios.mjs','batch-grade8-geometry.mjs','batch-grade8-measurement.mjs','batch-grade8-algebra.mjs','batch-grade8-data-probability.mjs']){
  assets.add(new URL('visual-lessons/'+file,self.registration.scope).href);
}
for(const file of ['bacteria','archaea','protist','fungi','plant','animal','roots','seedling','fern','moss','fish','jellyfish','sparrow','bat','frog','fossil','grasshopper','camel','condensation']){
  assets.add(new URL('visual-lessons/science-photos/'+file+'.webp',self.registration.scope).href);
}
assets.add(new URL('visual-lessons/science-photo-credits.html',self.registration.scope).href);
assets.add(new URL('qabas-pwa-update.js',self.registration.scope).href);
// One compact download per course. Decode only the last course requested.
const summaryPacks=new Map();
for(const course of ['timss4math','timss4science','timss8math','timss8science']){
  const href=new URL('lesson-summaries/offline-'+course+'.json',self.registration.scope).href;
  assets.add(href);
  summaryPacks.set(course,href);
}
let lastPack;
async function packedSummary(url,stored){
  const [course,file]=url.pathname.split('/').slice(-2);
  const skill=file.slice(0,-5);
  if(lastPack?.course!==course){
    lastPack={course,data:stored(summaryPacks.get(course)).then(response=>response.json())};
  }
  const pack=lastPack;
  try{
    const row=(await pack.data)[skill];
    if(row?.path===course && row.skill===skill && row.status==='approved' &&
       row.references?.student?.reviewed && row.references.student.pages){
      return new Response(JSON.stringify(row),{headers:{'Content-Type':'application/json; charset=utf-8'}});
    }
  }catch{
    if(lastPack===pack)lastPack=undefined;
  }
}
const staticFiles=new Map();
const cacheKeys=new Map();
const indexPage=new URL('index.html',self.registration.scope).href;
const lessonVersion=/^lesson-summaries\/timss[48](?:math|science)\/\d+-\d+(?:\.json\?v=2026-12-10-lesson-concepts|\.(?:json|pdf)\?v=2026-12-08-arabic-labels)$/;
const isLessonAsset=href=>href.startsWith(self.registration.scope)&&lessonVersion.test(href.slice(self.registration.scope.length));
for(const href of assets){
  const url=new URL(href);
  // The static host serves the same file for these release markers.
  const name=href===indexPage?self.registration.scope:
    url.searchParams.size===1&&url.searchParams.has('v')?url.origin+url.pathname:href;
  cacheKeys.set(href,name);
  staticFiles.set(name,href);
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    const bundles=[...staticFiles.entries()];
    try {
      // Keep up to 16 transfers in flight without blocking behind each slow file.
      // Retry a transient failure locally, then abandon the whole candidate if
      // it still cannot be completed. Never write to the active release.
      const queue=bundles.values();
      let failed;
      async function download(){
        for(const [key,href] of queue){
          if(failed)return;
          for(let attempt=0;attempt<3;attempt++){
            try{
              const request=new Request(href,{cache:'reload',signal:globalThis.AbortSignal?.timeout?.(45000)});
              const response=await fetch(request);
              if(!response.ok)throw new Error('Cannot precache '+request.url+': '+response.status);
              await cache.put(new Request(key),response);
              break;
            }catch(error){
              if(attempt===2 || error.name==='QuotaExceededError'){
                failed=error;
                return;
              }
              if(failed)return;
              await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)));
            }
          }
        }
      }
      await Promise.all(Array.from({length:16},download));
      if(failed)throw failed;
      // A deployment can change while the files are downloading. Never activate such a bundle.
      const response=await fetch(new Request(new URL('service-worker.js',self.registration.scope),{cache:'no-store'}));
      const published=response.ok && /^const version='([^']+)'/m.exec(await response.text())?.[1];
      if(published!==version)throw new Error('The release changed while preparing its offline files');
    }catch(error){
      await caches.delete(cacheName);
      throw error;
    }
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const previous=(await caches.keys()).filter(key=>key.startsWith(prefix)&&key!==cacheName);
    const current=await caches.open(cacheName);
    for(const key of previous.reverse()){
      const cache=await caches.open(key);
      for(const request of await cache.keys()){
        if(!isLessonAsset(request.url)||await current.match(request))continue;
        const response=await cache.match(request);
        if(response?.ok)await current.put(request,response).catch(()=>{});
      }
      await caches.delete(key);
    }
    await caches.delete('qabas-visual-audio-v1');
    await self.clients.claim();
  })());
});
// A waiting worker may take control only when every open platform window is safe.
const updateClients=async()=> (await self.clients.matchAll({type:'window',includeUncontrolled:true}))
  .filter(client=>client.url.startsWith(self.registration.scope));
let activationAttempt=null;
let lastActivationAttempt=0;

function requestClientConsent(client,id,type) {
  return new Promise(resolve=>{
    const channel=new MessageChannel();
    const finish=ready=>{
      clearTimeout(timeout);
      channel.port1.close();
      resolve(ready);
    };
    const timeout=setTimeout(()=>finish(false),1500);
    channel.port1.onmessage=event=>finish(event.data===true);
    try { client.postMessage({type,id},[channel.port2]); }
    catch { finish(false); }
  });
}

async function activateWhenSafe() {
  const clients=await updateClients();
  const id=String(Date.now())+'-'+Math.random();
  let committed=false;
  try {
    const answers=await Promise.all(clients.map(client=>requestClientConsent(client,id,'QB_UPDATE_CHECK')));
    if (!answers.every(Boolean)) return;
    const prepared=await Promise.all(clients.map(client=>requestClientConsent(client,id,'QB_UPDATE_PREPARE')));
    if (!prepared.every(Boolean)) return;
    const current=await updateClients();
    if (current.length!==clients.length || current.some(client=>!clients.some(original=>original.id===client.id))) return;
    const speaker=current.find(client=>client.focused) || current.find(client=>client.visibilityState==='visible') || current[0];
    for (const client of clients) client.postMessage({type:'QB_UPDATE_COMMIT',id,announce:client.id===speaker?.id});
    await self.skipWaiting();
    committed=true;
  } finally {
    if (!committed) for (const client of clients) client.postMessage({type:'QB_UPDATE_RELEASE',id});
  }
}

self.addEventListener('message',event=>{
  if (event.data?.type==='QB_UPDATE_REQUEST') {
    if (!activationAttempt && Date.now()-lastActivationAttempt>=3000) {
      lastActivationAttempt=Date.now();
      activationAttempt=activateWhenSafe().catch(()=>{}).finally(()=>{activationAttempt=null;});
    }
    if (activationAttempt) event.waitUntil(activationAttempt);
  } else if (event.data==='QB_ACTIVATE') {
    // Migration from the earlier manual-update UI. Do not force other old tabs to update.
    event.waitUntil((async()=>{
      const clients=await updateClients();
      if (clients.length===1 && clients[0].id===event.source?.id) await self.skipWaiting();
    })());
  }
});
self.addEventListener('fetch',event=>{
  const request=event.request, url=new URL(request.url);
  url.hash='';
  const known=assets.has(url.href);
  const lessonAsset=isLessonAsset(url.href);
  if (request.method!=='GET' || (!known && !lessonAsset && (request.mode!=='navigate' || !url.href.startsWith(self.registration.scope)))) return;
  event.respondWith((async()=>{
    const stored=entry=>{
      const href=entry.url??entry.href??entry;
      return caches.match(cacheKeys.get(href)??href,{cacheName});
    };
    if (lessonAsset && request.mode!=='navigate') {
      if(url.pathname.endsWith('.json') && url.search==='?v=2026-12-10-lesson-concepts'){
        const summary=await packedSummary(url,stored);
        if(summary)return summary;
      }
      const cached=await stored(request);
      if(cached) return cached;
      const response=await fetch(request);
      if(response.ok&&/application\/(?:json|pdf)|text\/json/.test(response.headers.get('content-type')||'')) {
        try { await (await caches.open(cacheName)).put(request,response.clone()); } catch {}
      }
      return response;
    }
    if (request.mode!=='navigate') return (await stored(url.href)) || fetch(request);
    const plain=new URL(url.pathname,url);
    // The active worker serves its own documents with their matching scripts.
    // A game can still read its grade and semester from the original URL.
    const bundledDocument=assets.has(plain.href)&&(plain.href===self.registration.scope||plain.pathname.endsWith('.html'));
    const localPage=async()=>await stored(request)||(bundledDocument?await stored(plain):null);
    if(bundledDocument){
      const cached=await localPage();
      if(cached)return cached;
    }
    try {
      const response=await fetch(request);
      if (!response.ok) return (await localPage()) || response;
      return response;
    } catch {
      return (await localPage()) || (await stored(new URL('./offline.html',self.registration.scope)));
    }
  })());
});
