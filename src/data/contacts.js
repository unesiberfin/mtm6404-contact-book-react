// Fictional sample contacts using reserved email addresses.
export const sampleContacts = [
  {
    id: 'ava-bennett',
    firstName: 'Ava',
    lastName: 'Bennett',
    email: 'ava.bennett@example.com',
    phone: '(613) 555-0101',
    company: 'Studio North',
    jobTitle: 'Brand designer',
    group: 'Work',
    favorite: true,
    address: 'Ottawa, Ontario',
    birthday: '1998-04-12',
    notes: 'Met at the design meetup. Always has a good book recommendation.',
  },
  {
    id: 'liam-chen',
    firstName: 'Liam',
    lastName: 'Chen',
    email: 'liam.chen@example.com',
    phone: '(416) 555-0102',
    company: 'Common Ground',
    jobTitle: 'Product designer',
    group: 'Friends',
    favorite: true,
    address: 'Toronto, Ontario',
    notes: 'Coffee, weekend hikes, and very strong opinions about typography.',
  },
  {
    id: 'sophie-davis',
    firstName: 'Sophie',
    lastName: 'Davis',
    email: 'sophie.davis@example.com',
    phone: '(613) 555-0103',
    company: 'Bloom Creative',
    jobTitle: 'Art director',
    group: 'Work',
    favorite: false,
    address: 'Ottawa, Ontario',
    notes: '',
  },
  {
    id: 'noah-garcia',
    firstName: 'Noah',
    lastName: 'Garcia',
    email: 'noah.garcia@example.com',
    phone: '(514) 555-0104',
    company: '',
    jobTitle: 'Photographer',
    group: 'Friends',
    favorite: false,
    address: 'Montréal, Québec',
    notes: 'Ask about the photos from our last trip.',
  },
  {
    id: 'emma-johnson',
    firstName: 'Emma',
    lastName: 'Johnson',
    email: 'emma.johnson@example.com',
    phone: '(416) 555-0105',
    company: 'Evergreen',
    jobTitle: 'Marketing manager',
    group: 'Work',
    favorite: true,
    address: 'Toronto, Ontario',
    notes: '',
  },
  {
    id: 'oliver-kim',
    firstName: 'Oliver',
    lastName: 'Kim',
    email: 'oliver.kim@example.com',
    phone: '(613) 555-0106',
    company: '',
    jobTitle: 'Student',
    group: 'Family',
    favorite: false,
    address: 'Ottawa, Ontario',
    notes: 'Cousin. Studying architecture.',
  },
  {
    id: 'mia-patel',
    firstName: 'Mia',
    lastName: 'Patel',
    email: 'mia.patel@example.com',
    phone: '(647) 555-0107',
    company: 'Little Things',
    jobTitle: 'Illustrator',
    group: 'Friends',
    favorite: true,
    address: 'Toronto, Ontario',
    notes: '',
  },
  {
    id: 'ethan-robinson',
    firstName: 'Ethan',
    lastName: 'Robinson',
    email: 'ethan.robinson@example.com',
    phone: '(613) 555-0108',
    company: 'Fieldwork',
    jobTitle: 'Developer',
    group: 'Work',
    favorite: false,
    address: 'Ottawa, Ontario',
    notes: '',
  },
  {
    id: 'isabella-thompson',
    firstName: 'Isabella',
    lastName: 'Thompson',
    email: 'isabella.thompson@example.com',
    phone: '(905) 555-0109',
    company: '',
    jobTitle: 'Teacher',
    group: 'Family',
    favorite: false,
    address: 'Hamilton, Ontario',
    notes: '',
  },
  {
    id: 'lucas-wilson',
    firstName: 'Lucas',
    lastName: 'Wilson',
    email: 'lucas.wilson@example.com',
    phone: '(416) 555-0110',
    company: 'Made Together',
    jobTitle: 'Creative director',
    group: 'Work',
    favorite: false,
    address: 'Toronto, Ontario',
    notes: '',
  },
  {
    id: 'amelia-wong',
    firstName: 'Amelia',
    lastName: 'Wong',
    email: 'amelia.wong@example.com',
    phone: '(613) 555-0111',
    company: '',
    jobTitle: 'Chef',
    group: 'Friends',
    favorite: false,
    address: 'Ottawa, Ontario',
    notes: '',
  },
  {
    id: 'james-young',
    firstName: 'James',
    lastName: 'Young',
    email: 'james.young@example.com',
    phone: '(519) 555-0112',
    company: '',
    jobTitle: 'Engineer',
    group: 'Family',
    favorite: false,
    address: 'London, Ontario',
    notes: '',
  },
]

export const groups = ['Friends', 'Work', 'Family', 'Other']
export const emptyContact = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  company: '',
  jobTitle: '',
  group: 'Other',
  favorite: false,
  address: '',
  birthday: '',
  notes: '',
}
export function sortContacts(contacts) {
  return [...contacts].sort(
    (a, b) =>
      (a.lastName || '').localeCompare(b.lastName || '', undefined, {
        sensitivity: 'base',
      }) ||
      (a.firstName || '').localeCompare(b.firstName || '', undefined, {
        sensitivity: 'base',
      }),
  )
}
export function filterContacts(contacts, search, group, favorites) {
  const terms = search.trim().toLocaleLowerCase().split(/\s+/)
  return sortContacts(contacts).filter((c) => {
    const name = `${c.firstName} ${c.lastName}`.toLocaleLowerCase()
    return (
      terms.every((term) => name.includes(term)) &&
      (!group || c.group === group) &&
      (!favorites || c.favorite)
    )
  })
}
export function validateContact(data) {
  if (!data.firstName?.trim() || !data.lastName?.trim())
    throw new Error('Please enter a first and last name.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email?.trim()))
    throw new Error('Please enter a valid email address.')
  if (!groups.includes(data.group))
    throw new Error('Please choose a valid group.')
  return Object.fromEntries(
    Object.entries(data)
      .filter(([key]) => key in emptyContact)
      .map(([key, value]) => [
        key,
        typeof value === 'string' ? value.trim() : value,
      ]),
  )
}
