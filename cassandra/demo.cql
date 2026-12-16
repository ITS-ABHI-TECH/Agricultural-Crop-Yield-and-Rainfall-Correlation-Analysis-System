USE agriculture;
CONSISTENCY ONE;
INSERT INTO practice(id,label) VALUES(1,'draft');
UPDATE practice SET label='checked' WHERE id=1;
CONSISTENCY QUORUM;
SELECT * FROM practice WHERE label='checked';
DELETE FROM practice WHERE id=1;
SELECT * FROM practice WHERE id=1;
