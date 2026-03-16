

export const getInitials = (name: any) => {
  try{
    if (typeof name === 'string') {
      const nameParts = name.split(' ');
      const firstNameInitial = nameParts[0] ? nameParts[0].charAt(0).toUpperCase() : '';
      const lastNameInitial = nameParts[1] ? nameParts[1].charAt(0).toUpperCase() : '';
      return firstNameInitial + lastNameInitial;
    } else {
      const firstNameInitial = name.given ? name.given.charAt(0).toUpperCase() : '';
      const lastNameInitial = name.family ? name.family.charAt(0).toUpperCase() : '';
      return firstNameInitial + lastNameInitial;
    }
  }catch(err){
    console.error(err)
    return err;
  }
}

export const sortContactsAlphabetically = (contacts: any) => {
  if(!contacts){
    return
  }
  return contacts.sort((a:any, b:any) => {
    const nameA = a.name?.toUpperCase();
    const nameB = b.name?.toUpperCase();
    if (nameA < nameB) return -1;
    if (nameA > nameB) return 1;
    return 0;
  });
};

export const groupContactsByAlphabet = (contacts: any) => {
  const groupedContacts = {} as any;

  contacts.forEach((contact: any) => {
    const displayName = contact.name?.trim();
    if (displayName && displayName.length > 0) {
      const firstLetter = displayName.charAt(0).toUpperCase();

      // Ensure it's a valid alphabetic character (A-Z)
      if (firstLetter.match(/[A-Z]/)) {
        if (!groupedContacts[firstLetter]) {
          groupedContacts[firstLetter] = [];
        }
        groupedContacts[firstLetter].push(contact);
      }
    }
  });

  return groupedContacts;
};

