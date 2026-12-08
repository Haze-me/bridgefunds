// Real photos are .jpg; the rest are drawings. Credits are shown on /photo-credits.
const photos = ['classroom', 'coding', 'graduation', 'study', 'books']

export const image = (name) => `/images/${name}.${photos.includes(name) ? 'jpg' : 'svg'}`

const wiki = 'https://commons.wikimedia.org/wiki/File:'
const cc0 = ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/']
const ccby = ['CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/']

// [title, author, [licence, licence link], source page]
export const credits = [
  ['Adult coding collaborate', 'Christina Morillo', cc0, `${wiki}Adult-coding-collaborate-1181472.jpg`],
  ['Programmer at work', 'Crew', cc0, `${wiki}Programmer_at_work_(Unsplash).jpg`],
  ['Graduation (UHPC 6212)', 'Unknown photographer', ['Public domain'], `${wiki}Graduation_(UHPC_6212).jpg`],
  ['Woman Learning to Code', 'gdsteam', ccby, `${wiki}Woman_Learning_to_Code.jpg`],
  ['Cozy study space with an open book, fresh apple, and laptop', 'Shixart1985', ccby,
    `${wiki}Cozy_study_space_with_an_open_book,_fresh_apple,_and_laptop_on_a_desk_in_bright_natural_light.jpg`],
]
