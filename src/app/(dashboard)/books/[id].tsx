import { StyleSheet, Text } from "react-native";

import Spacer from "@/components/Spacer";
import ThemedText from "@/components/ThemedText";
import ThemedView from "@/components/ThemedView";
import ThemedCard from "@/components/ThemedCard";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useBooks } from "@/hooks/useBooks";
import ThemedLoader from "@/components/ThemedLoader";
import ThemedButton from "@/components/ThemedButton";
import { Colors } from "@/constants/Colors";
import type { Book } from "@/contexts/BooksContext";

const BookDetails = () => {
  const [book, setBook] = useState<Book | null>(null);

  const { id } = useLocalSearchParams();
  const bookId = Array.isArray(id) ? id[0] : id;
  const { fetchBookById, deleteBook } = useBooks();
  const router = useRouter();

  const handleDelete = async () => {
    if (!bookId) return;

    await deleteBook(bookId);
    setBook(null);
    router.replace("/books");
  };

  useEffect(() => {
    let isActive = true;

    async function loadBook() {
      setBook(null);

      if (!bookId) return;

      const bookData = await fetchBookById(bookId);

      if (isActive) {
        setBook(bookData);
      }
    }

    loadBook();

    return () => {
      isActive = false;
      setBook(null);
    };
  }, [bookId, fetchBookById]);

  if (!book) {
    return (
      <ThemedView safe={true} style={styles.container}>
        <ThemedLoader />
      </ThemedView>
    );
  }

  return (
    <ThemedView safe={true} style={styles.container}>
      <ThemedCard style={styles.card}>
        <ThemedText style={styles.title}>{book.title}</ThemedText>
        <ThemedText>Written by {book.author}</ThemedText>
        <Spacer />

        <ThemedText title={true}>Book description:</ThemedText>
        <Spacer height={10} />

        <ThemedText>{book.description}</ThemedText>
      </ThemedCard>

      <ThemedButton style={styles.delete} onPress={handleDelete}>
        <Text style={{ color: "#fff", textAlign: "center" }}>Delete Book</Text>
      </ThemedButton>
    </ThemedView>
  );
};

export default BookDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "stretch",
  },
  title: {
    fontSize: 22,
    marginVertical: 10,
  },
  card: {
    margin: 20,
  },
  delete: {
    marginTop: 40,
    backgroundColor: Colors.warning,
    width: 200,
    alignSelf: "center",
  },
});
