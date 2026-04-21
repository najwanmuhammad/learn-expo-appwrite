import {
  createContext,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { databases, client } from "@/lib/appwrite";
import { useUser } from "@/hooks/useUser";
import { ID, Permission, Query, Role } from "react-native-appwrite";
import type { Models } from "react-native-appwrite";

const DATABASE_ID = "69e3e4cd002632117e63";
const COLLECTION_ID = "69e59b0c0031821f25de";

export type Book = Models.Document & {
  title: string;
  author: string;
  description: string;
  userId: string;
  [key: string]: unknown;
};

type BookInput = Pick<Book, "title" | "author" | "description">;

type BooksContextValue = {
  books: Book[];
  fetchBooks: () => Promise<void>;
  fetchBookById: (id: string) => Promise<Book | null>;
  createBook: (data: BookInput) => Promise<void>;
  deleteBook: (id: string) => Promise<void>;
};

export const BooksContext = createContext<BooksContextValue | undefined>(
  undefined,
);

export function BooksProvider({ children }: { children: ReactNode }) {
  const [books, setBooks] = useState<Book[]>([]);
  const { user } = useUser();

  const isNotFoundError = (error: unknown) => {
    const withCode = error as { code?: number };
    return withCode?.code === 404;
  };

  function upsertBook(list: Book[], nextBook: Book) {
    const index = list.findIndex((book) => book.$id === nextBook.$id);

    if (index === -1) {
      return [...list, nextBook];
    }

    const updated = [...list];
    updated[index] = { ...updated[index], ...nextBook };
    return updated;
  }

  function dedupeBooksById(list: Book[]) {
    const unique = new Map<string, Book>();

    for (const book of list) {
      unique.set(book.$id, book);
    }

    return Array.from(unique.values());
  }

  const fetchBooks = useCallback(async () => {
    try {
      if (!user) {
        setBooks([]);
        return;
      }

      const response = await databases.listDocuments<Book>(
        DATABASE_ID,
        COLLECTION_ID,
        [Query.equal("userId", user.$id)],
      );
      setBooks(dedupeBooksById(response.documents));
    } catch (error) {
      console.error(error instanceof Error ? error.message : error);
    }
  }, [user]);

  const fetchBookById = useCallback(async (id: string) => {
    try {
      const response = await databases.getDocument<Book>(
        DATABASE_ID,
        COLLECTION_ID,
        id,
      );

      return response;
    } catch (error) {
      if (!isNotFoundError(error)) {
        console.error(error instanceof Error ? error.message : error);
      }
      return null;
    }
  }, []);

  const createBook = useCallback(
    async (data: BookInput) => {
      try {
        if (!user) {
          throw new Error("No authenticated user found");
        }

        const permissions = [
          Permission.read(Role.user(user.$id)),
          Permission.update(Role.user(user.$id)),
          Permission.delete(Role.user(user.$id)),
        ];

        await databases.createDocument<Book>(
          DATABASE_ID,
          COLLECTION_ID,
          ID.unique(),
          { ...data, userId: user.$id },
          permissions,
        );
      } catch (error) {
        console.error(error instanceof Error ? error.message : error);
      }
    },
    [user],
  );

  const deleteBook = useCallback(async (id: string) => {
    try {
      await databases.deleteDocument(DATABASE_ID, COLLECTION_ID, id);
      setBooks((currentBooks) =>
        currentBooks.filter((book) => book.$id !== id),
      );
    } catch (error) {
      console.error(error instanceof Error ? error.message : error);
    }
  }, []);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    const channel = `databases.${DATABASE_ID}.collections.${COLLECTION_ID}.documents`;

    if (user) {
      fetchBooks();

      unsubscribe = client.subscribe(channel, (response) => {
        const { payload, events } = response;
        const payloadBook = payload as Partial<Book>;

        if (
          events[0]?.includes("create") &&
          payloadBook.$id &&
          payloadBook.userId === user.$id
        ) {
          setBooks((prevBooks) => upsertBook(prevBooks, payloadBook as Book));
        }

        if (
          events[0]?.includes("update") &&
          payloadBook.$id &&
          payloadBook.userId === user.$id
        ) {
          setBooks((prevBooks) => upsertBook(prevBooks, payloadBook as Book));
        }

        if (events[0]?.includes("delete") && payloadBook.$id) {
          setBooks((prevBooks) =>
            prevBooks.filter((book) => book.$id !== payloadBook.$id),
          );
        }
      });
    } else {
      setBooks([]);
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [user]);

  const value = useMemo(
    () => ({ books, fetchBooks, fetchBookById, createBook, deleteBook }),
    [books, fetchBooks, fetchBookById, createBook, deleteBook],
  );

  return (
    <BooksContext.Provider value={value}>{children}</BooksContext.Provider>
  );
}
