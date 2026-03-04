import Header from "@/components/navigation/Header";
import BookCard from "@/components/BookCard";
import dbConnect from "@/lib/mongodb";
import Book from "@/models/Book";

type PageProps = { params: { genre: string } };

function normalizeGenre(param: string): string {
  // Convert to lowercase and remove any non-alphanumeric characters except spaces
  const cleaned = (param || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").trim();
  
  // Common genre mappings
  const genreMappings: Record<string, string> = {
    'scifi': 'sci fi',
    'sciencefiction': 'sci fi',
    'science fiction': 'sci fi',
    'textbooks': 'textbook',
    'textbook': 'textbook',
  };

  // Check if the cleaned param matches any of our mappings
  const normalized = genreMappings[cleaned.replace(/\s+/g, '').toLowerCase()] || cleaned;
  
  // Title case the result
  return normalized
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default async function GenrePage({ params }: PageProps) {
  const normalizedGenre = normalizeGenre(params.genre);

  await dbConnect();

  // More flexible genre matching - check if the genre includes the search term
  // This will match "Sci-Fi" to "sci fi", "science fiction", etc.
  const genreRegex = new RegExp(
    normalizedGenre
      .toLowerCase()
      .split(' ')
      .map(term => `(?=.*${escapeRegex(term)})`)
      .join(''), 
    'i'
  );

  // Find books that match the genre and are either for sale or rent
  const docs = await Book.find({ 
    genre: genreRegex,
    category: { $in: ['sell', 'rent'] },
    isAvailable: true
  }).lean();

  // Log query and sample of returned data for debugging
  console.log("[GenrePage] Query:", {
    param: params.genre,
    normalizedGenre,
    query: { genre: normalizedGenre, category: { $in: ['sell', 'rent'] }, isAvailable: true },
    returned: docs?.length || 0,
    sample: docs?.slice(0, 2).map((d: any) => ({ _id: d._id, name: d.name, title: d.title, genre: d.genre })) || [],
  });

  const heading = `${normalizedGenre} Books`;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="font-playfair text-3xl md:text-4xl font-bold text-foreground">{heading}</h1>
            <p className="text-muted-foreground mt-2">Browse all books in the {normalizedGenre} genre</p>
          </div>

          {(!docs || docs.length === 0) ? (
            <div className="text-center py-16 text-muted-foreground">
              No books available in this genre right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {docs.map((book: any) => (
                <BookCard key={String(book._id)} book={{
                  _id: String(book._id),
                  name: book.name || book.title,
                  title: book.title,
                  author: book.author,
                  genre: book.genre,
                  condition: book.condition,
                  price: book.price,
                  photo: book.photo,
                  rating: book.rating,
                  reviews: book.reviews,
                  isAvailable: book.isAvailable,
                }} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
