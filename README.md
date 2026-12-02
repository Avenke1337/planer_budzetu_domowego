# Aplikacja jest na github pages aby Pan Profesor nie musiał nic pobierać :)


# Planer budżetu domowego

Aplikacja do śledzenia przychodów i wydatków, sprawdzania salda oraz pilnowania miesięcznego limitu wydatków.

## Wymagania zadania 5.3

- **Formularz operacji** – opis, kwota, typ (przychód lub wydatek) i kategoria wybierana z listy. Jest siedem kategorii: żywność, mieszkanie, transport, rozrywka, zdrowie, wynagrodzenie i inne.
- **Walidacja** – opis musi zawierać tekst, a kwota musi być liczbą większą od zera i mieć maksymalnie dwa miejsca po przecinku. Można używać przecinka lub kropki.
- **Tabela operacji** – operacje są przechowywane w tablicy obiektów. Wiersze `<tr>` są dodawane metodą jQuery `.append()`. Tabela pokazuje opis, kategorię i kwotę. Przychody są zielone, wydatki czerwone, a każdą operację można usunąć.
- **Podsumowanie** – suma przychodów, suma wydatków i saldo. Dodatnie saldo jest zielone, ujemne czerwone, a zerowe ma neutralny kolor.
- **Wydatki według kategorii** – zestawienie kwot i udziałów procentowych w łącznych wydatkach. Szerokość paska odpowiada udziałowi danej kategorii.
- **Filtrowanie i sortowanie** – filtry typu i kategorii działają jednocześnie. Kwoty można sortować rosnąco i malejąco oraz wrócić do kolejności dodania.
- **Edycja** – przycisk „Edytuj” wczytuje dane do formularza. Zmiany można zapisać albo anulować.
- **Zapis danych** – operacje są zapisywane w `localStorage` przez `JSON.stringify()` i odtwarzane po odświeżeniu przez `JSON.parse()`.

## Dodatkowe funkcje

- **Data operacji i filtr miesiąca** – formularz podpowiada dzisiejszą datę. Datę widać w tabeli i można ją edytować. Wybrany miesiąc zmienia tabelę, podsumowanie i paski wydatków. Starsze operacje bez daty pojawiają się w widoku wszystkich miesięcy.
- **Miesięczny limit wydatków** – każdy miesiąc może mieć osobny limit zapisany w `localStorage`. Pasek pokazuje wykorzystanie limitu. Po przekroczeniu zmienia kolor na czerwony, a komunikat podaje kwotę przekroczenia.
- **Czyszczenie filtrów i komunikaty w tabeli** – przycisk „Wyczyść filtry” przywraca domyślny widok, łącznie z kolejnością dodania. Tabela rozróżnia brak operacji od braku wyników dla aktualnych filtrów.
- **Tryb jasny i ciemny** – ciemny motyw uruchamia się domyślnie. Przycisk zmienia motyw i swój napis, a wybór jest zapamiętywany po odświeżeniu.
- **Własny wygląd** – akcenty w kolorze royal blue, karty podsumowania i układ dopasowany do szerokości ekranu. Filtry typu i kategorii oraz sortowanie korzystają z rozwijanych menu Bootstrap.
