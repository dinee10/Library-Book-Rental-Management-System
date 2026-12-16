// Demo catalogue: 24 books across all four categories.
// Covers are generated and stored in MongoDB GridFS by seed.js.
const books = [
  // Fiction 
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Fiction', formats: ['Hardcover', 'Paperback', 'E-Book'], availableCopies: 5,
    description: 'A young girl in the American South watches her lawyer father defend a Black man falsely accused of a crime, learning about courage and prejudice.' },
  { title: '1984', author: 'George Orwell', category: 'Fiction', formats: ['Paperback', 'E-Book'], availableCopies: 6,
    description: 'A dystopian novel about a man who questions a totalitarian regime that watches and rewrites everything, including the truth.' },
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Fiction', formats: ['Hardcover', 'Paperback'], availableCopies: 4,
    description: 'A mysterious millionaire throws lavish parties on Long Island while chasing a lost love in the Jazz Age.' },
  { title: 'Pride and Prejudice', author: 'Jane Austen', category: 'Fiction', formats: ['Paperback', 'E-Book'], availableCopies: 3,
    description: 'Elizabeth Bennet and Mr Darcy overcome pride, class and first impressions in this classic comedy of manners.' },
  { title: 'The Alchemist', author: 'Paulo Coelho', category: 'Fiction', formats: ['Paperback', 'E-Book'], availableCopies: 7,
    description: 'A shepherd boy travels from Spain to the Egyptian desert in search of treasure and discovers his personal legend.' },
  { title: 'Dune', author: 'Frank Herbert', category: 'Fiction', formats: ['Hardcover', 'Paperback', 'E-Book'], availableCopies: 0,
    description: 'On the desert planet Arrakis, young Paul Atreides is drawn into a struggle over the most valuable substance in the universe.' },

  //  Non-Fiction (biography, self-help, history, memoir)
  { title: 'Steve Jobs', author: 'Walter Isaacson', category: 'Non-Fiction', formats: ['Hardcover', 'E-Book'], availableCopies: 3,
    description: 'A biography of the Apple co-founder based on more than forty interviews, covering his genius, ambition and flaws.' },
  { title: 'Atomic Habits', author: 'James Clear', category: 'Non-Fiction', formats: ['Hardcover', 'Paperback', 'E-Book'], availableCopies: 8,
    description: 'A self-help guide to building good habits and breaking bad ones through small, consistent changes.' },
  { title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', category: 'Non-Fiction', formats: ['Paperback', 'E-Book'], availableCopies: 4,
    description: 'A sweeping history of our species, from the cognitive revolution to modern capitalism and technology.' },
  { title: 'Educated', author: 'Tara Westover', category: 'Non-Fiction', formats: ['Paperback', 'E-Book'], availableCopies: 2,
    description: 'A memoir of a woman raised by survivalists who teaches herself enough to earn a PhD from Cambridge.' },
  { title: 'The Diary of a Young Girl', author: 'Anne Frank', category: 'Non-Fiction', formats: ['Paperback'], availableCopies: 3,
    description: 'The wartime diary of a Jewish girl hiding with her family in Amsterdam during the Nazi occupation.' },
  { title: 'Becoming', author: 'Michelle Obama', category: 'Non-Fiction', formats: ['Hardcover', 'E-Book'], availableCopies: 1,
    description: 'The former First Lady reflects on her childhood in Chicago, her career and her years in the White House.' },

  // Academic (textbooks)
  { title: 'Introduction to Algorithms', author: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein', category: 'Academic', formats: ['Hardcover', 'E-Book'], availableCopies: 4,
    description: 'The standard university textbook on algorithms, covering sorting, graphs, dynamic programming and complexity.' },
  { title: 'Clean Code', author: 'Robert C. Martin', category: 'Academic', formats: ['Paperback', 'E-Book'], availableCopies: 5,
    description: 'A handbook of agile software craftsmanship with practical rules for writing readable, maintainable code.' },
  { title: 'Database System Concepts', author: 'Abraham Silberschatz, Henry F. Korth, S. Sudarshan', category: 'Academic', formats: ['Hardcover', 'E-Book'], availableCopies: 3,
    description: 'A comprehensive textbook on relational databases, SQL, transactions, indexing and database design.' },
  { title: 'Operating System Concepts', author: 'Abraham Silberschatz, Peter B. Galvin, Greg Gagne', category: 'Academic', formats: ['Hardcover', 'Paperback'], availableCopies: 2,
    description: 'Covers processes, memory management, file systems and security in modern operating systems.' },
  { title: 'Computer Networking: A Top-Down Approach', author: 'James F. Kurose, Keith W. Ross', category: 'Academic', formats: ['Paperback', 'E-Book'], availableCopies: 3,
    description: 'Introduces computer networks starting from the application layer and working down to the physical layer.' },
  { title: 'Artificial Intelligence: A Modern Approach', author: 'Stuart Russell, Peter Norvig', category: 'Academic', formats: ['Hardcover', 'E-Book'], availableCopies: 2,
    description: 'A leading textbook on AI covering search, knowledge representation, machine learning and robotics.' },

  // Comics 
  { title: 'Watchmen', author: 'Alan Moore, Dave Gibbons', category: 'Comics', formats: ['Paperback', 'Hardcover'], availableCopies: 3,
    description: 'A landmark graphic novel that deconstructs the superhero genre in an alternate Cold War America.' },
  { title: 'Maus', author: 'Art Spiegelman', category: 'Comics', formats: ['Paperback'], availableCopies: 2,
    description: 'A Pulitzer Prize-winning graphic memoir that tells a father\'s Holocaust story with mice and cats.' },
  { title: 'Persepolis', author: 'Marjane Satrapi', category: 'Comics', formats: ['Paperback', 'E-Book'], availableCopies: 4,
    description: 'An autobiographical comic about growing up in Iran during and after the Islamic Revolution.' },
  { title: 'Saga, Volume 1', author: 'Brian K. Vaughan, Fiona Staples', category: 'Comics', formats: ['Paperback', 'E-Book'], availableCopies: 5,
    description: 'Two soldiers from warring alien races fall in love and run from both sides to protect their newborn daughter.' },
  { title: 'Batman: Year One', author: 'Frank Miller, David Mazzucchelli', category: 'Comics', formats: ['Paperback'], availableCopies: 3,
    description: 'The origin story of Batman and the early days of Jim Gordon in a corrupt Gotham City.' },
  { title: 'The Sandman, Volume 1: Preludes & Nocturnes', author: 'Neil Gaiman', category: 'Comics', formats: ['Paperback', 'E-Book'], availableCopies: 2,
    description: 'Morpheus, the Lord of Dreams, escapes decades of captivity and sets out to reclaim his lost power.' },
];

export default books;
