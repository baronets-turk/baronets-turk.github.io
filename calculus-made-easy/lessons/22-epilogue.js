{
Course.glossary({
  'swell': { term: { ru: 'франт' }, en: 'Old slang for a grand, fashionable person who thinks a lot of himself.', ru: 'Щёголь, важная персона, которая много о себе думает.' },
});
Course.autoterm([
  [{ en: /swells/, ru: /франт\p{L}*/u }, 'swell'],
]);

Course.lesson({
  id: 'epilogue', num: 22, label: '', chapter: 'epilogue', minutes: 3,
  part: { en: 'Afterword', ru: 'Послесловие' },
  title: { en: 'Epilogue and Apologue', ru: 'Эпилог и притча' },
  summary: { en: 'What the professional mathematicians will say about this book, and why the author does not mind.', ru: 'Что скажут об этой книге профессиональные математики и почему автора это не смущает.' },
  blocks: [
    { type: 'orig', to: 'end', notes: { b3: {
      en: '<i>What one fool can do, another can</i> is the motto on the title page of the book, where Thompson calls it an “ancient Simian proverb”.',
      ru: '<i>Что один дурак сумел, то и другой сумеет</i> — девиз на титульном листе книги, где Томпсон называет его «древней обезьяньей пословицей».',
    } } },
  ],
});
}
