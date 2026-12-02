$(function() {
    let operacje = [];
    let nastepneId = 1;
    let edytowanaOperacja = null;

    function dzisiejszaData() {
        let dzisiaj = new Date();
        let rok = dzisiaj.getFullYear();
        let miesiac = String(dzisiaj.getMonth() + 1).padStart(2, '0');
        let dzien = String(dzisiaj.getDate()).padStart(2, '0');

        return rok + '-' + miesiac + '-' + dzien;
    }

    function pasujeDoMiesiaca(operacja) {
        let miesiac = $('#filtrMiesiaca').val();

        if (miesiac === '') {
            return true;
        }

        return Boolean(operacja.data) && operacja.data.slice(0, 7) === miesiac;
    }


    //zapisywanie w localstorage



    function zapiszOperacje() {
        try {
            localStorage.setItem('operacjeBudzetu', JSON.stringify(operacje));
        } catch (blad) {
            console.warn('Nie udało się zapisać operacji.', blad);
        }
    }




    function wczytajOperacje() {
        try {
            let zapis = localStorage.getItem('operacjeBudzetu');

            if (zapis === null) {
                return;
            }

            let dane = JSON.parse(zapis);

            if (!Array.isArray(dane)) {
                return;
            }

            operacje = dane;

            for (let operacja of operacje) {
                nastepneId = Math.max(nastepneId, operacja.id + 1);
            }
        } catch (blad) {
            console.warn('Nie udało się wczytać operacji.', blad);
        }
    }



    //zakanczanie edycji
    function zakonczEdycje() {
        edytowanaOperacja = null;
        $('#formularz')[0].reset();
        $('#dataOperacji').val(dzisiejszaData());
        $('#opis, #kwota').removeClass('is-invalid');
        $('#zapiszOperacje').text('Dodaj');
        $('#anulujEdycje').addClass('d-none');
    }

    //filtrowanie kategori

    $('#filtrKategorii').append($('#kategoria option').clone());
    $('#filtrKategorii').val('');
    $('#filtrTypu, #filtrKategorii, #sortowanie').each(function() {
    let pole = $(this);
    let idPola = pole.attr('id');
    let idPrzycisku = idPola + 'Dropdown';

    let dropdown = $('<div>').addClass('dropdown');
    let przycisk = $('<button>')
        .attr('id', idPrzycisku)
        .attr('type', 'button')
        .attr('data-bs-toggle', 'dropdown')
        .attr('aria-expanded', 'false')
        .addClass('btn btn-sm dropdown-toggle przycisk-filtra');

    let lista = $('<ul>')
        .addClass('dropdown-menu')
        .attr('aria-labelledby', idPrzycisku);

    pole.find('option').each(function() {
        let wartosc = $(this).val();
        let opcja = $('<button>')
            .attr('type', 'button')
            .attr('data-wartosc', wartosc)
            .addClass('dropdown-item')
            .text($(this).text());

        opcja.on('click', function() {
            pole.val(wartosc).trigger('change');
        });

        lista.append($('<li>').append(opcja));
    });

    //odswiezanie dropdown

    function odswiezDropdown() {
        przycisk.text(pole.find('option:selected').text());

        lista.find('.dropdown-item').each(function() {
            let wybrana = $(this).attr('data-wartosc') === pole.val();
            $(this).toggleClass('active', wybrana);
            $(this).attr('aria-pressed', String(wybrana));
        });
    }

        dropdown.append(przycisk, lista);
        pole.after(dropdown).addClass('d-none');
        $('label[for="' + idPola + '"]').attr('for', idPrzycisku);

        pole.on('change', odswiezDropdown);
        odswiezDropdown();
    });

    $('#filtrTypu, #filtrKategorii, #sortowanie').on('change', function() {
        wyswietlOperacje();
    });
    $('#filtrMiesiaca').on('change', function() {
        wyswietlOperacje();
        obliczPodsumowanie();
        wyswietlWydatkiKategorie();
    });

    $('#wyczyscMiesiac').on('click', function() {
        $('#filtrMiesiaca').val('').trigger('change');
    });

    $('#wyczyscFiltry').on('click', function() {
    $('#filtrTypu, #filtrKategorii, #sortowanie').val('').trigger('change');
    $('#filtrMiesiaca').val('').trigger('change');
    });


    //limit

    function wyswietlLimit(wydatki) {
    let miesiac = $('#filtrMiesiaca').val();
    let pasek = $('#pasekLimitu');

    if (miesiac === '') {
        $('#panelLimitu').addClass('d-none');
        $('#limitInfo').text('Wybierz miesiąc w filtrze pod spodem.');
        return;
    }

    $('#panelLimitu').removeClass('d-none');

    let limit = Number(localStorage.getItem('limitBudzetu-' + miesiac));
    pasek.removeClass('bg-danger').css('width', '0%');

    if (limit <= 0) {
        $('#limitInfo').text('Brak limitu dla miesiąca ' + miesiac + '.');
        return;
    }
    $('#procentLimitu').text('');

    let procent = Math.min(wydatki / limit * 100, 100);
    let wydanoTekst = (wydatki / 100).toFixed(2).replace('.', ',');
    let limitTekst = (limit / 100).toFixed(2).replace('.', ',');
    let komunikat = 'Wydano ' + wydanoTekst + ' zł z ' + limitTekst + ' zł.';

    if (wydatki > limit) {
        let nadwyzka = ((wydatki - limit) / 100).toFixed(2).replace('.', ',');
        komunikat += ' Przekroczono limit o ' + nadwyzka + ' zł.';
        pasek.addClass('bg-danger');
    }

        $('#limitInfo').text(komunikat);
        pasek.css('width', procent + '%');
        $('#procentLimitu').text(Math.round(wydatki / limit * 100) + '%');
    }

    $('#formularzLimitu').on('submit', function(event) {
        event.preventDefault();

        let miesiac = $('#filtrMiesiaca').val();

        if (miesiac === '') {
            return;
        }

        let tekst = $('#kwotaLimitu').val().trim().replace(',', '.');
        let limit = Math.round(Number(tekst) * 100);
        let poprawnyFormat = /^\d+(\.\d{1,2})?$/.test(tekst);

        if (!poprawnyFormat || !Number.isSafeInteger(limit) || limit <= 0) {
            $('#bladLimitu').text('Wpisz kwotę większą od 0, maks. 2 miejsca po przecinku.');
            return;
        }

        localStorage.setItem('limitBudzetu-' + miesiac, String(limit));
        $('#bladLimitu').text('');
        this.reset();
        obliczPodsumowanie();
    });

    $('#filtrMiesiaca').on('change', function() {
        $('#formularzLimitu')[0].reset();
        $('#bladLimitu').text('');
    });


    //wyswietlanie operacji + sortowanie

    function wyswietlOperacje() {
    $('#listaOperacji').empty();
    let filtrTypu = $('#filtrTypu').val();
    let filtrKategorii = $('#filtrKategorii').val();

    let sortowanie = $('#sortowanie').val();
    let operacjeDoWyswietlenia = operacje.slice();

    if (sortowanie === 'rosnaco') {
        operacjeDoWyswietlenia.sort(function(a, b) {
            return a.kwota - b.kwota;
        });
    } else if (sortowanie === 'malejaco') {
        operacjeDoWyswietlenia.sort(function(a, b) {
            return b.kwota - a.kwota;
        });
    }

    for (let operacja of operacjeDoWyswietlenia) {
        if (!pasujeDoMiesiaca(operacja)) {
        continue;
        }
        if (filtrTypu !== '' && operacja.typ !== filtrTypu) {
            continue;
        }

        if (filtrKategorii !== '' && operacja.kategoria !== filtrKategorii) {
            continue;
        }
        let wiersz = $('<tr>');
        let kategoria = $('#kategoria option[value="' + operacja.kategoria + '"]').text();
        let kwota = operacja.kwota.toFixed(2).replace('.', ',') + ' zł';

        let komorkaKwoty = $('<td>');

        if (operacja.typ === 'przychod') {
            komorkaKwoty.text('+ ' + kwota).addClass('text-success');
        } else {
            komorkaKwoty.text('- ' + kwota).addClass('text-danger');
        }

        let przyciskUsun = $('<button>')
            .attr('type', 'button')
            .attr('data-id', operacja.id)
            .addClass('btn btn-danger btn-sm usun')
            .text('Usuń');

        wiersz.append($('<td>').text(operacja.opis));
        wiersz.append($('<td>').text(kategoria));
        wiersz.append(komorkaKwoty);
        let tekstDaty = 'Brak daty';

        if (operacja.data) {
            tekstDaty = operacja.data.split('-').reverse().join('.');
        }

        wiersz.append($('<td>').text(tekstDaty));
        let przyciskEdytuj = $('<button>')
        .attr('type', 'button')
        .attr('data-id', operacja.id)
        .addClass('btn btn-outline-primary btn-sm me-2 edytuj')
        .text('Edytuj');
        wiersz.append($('<td>').append(przyciskEdytuj, przyciskUsun));

        $('#listaOperacji').append(wiersz);
    }

    if ($('#listaOperacji').children().length === 0) {
    let komunikat = 'Brak operacji pasujących do filtrów.';

    if (operacje.length === 0) {
        komunikat = 'Dodaj pierwszą operację.';
    }

    let komorka = $('<td>')
        .attr('colspan', 5)
        .addClass('text-center text-body-secondary py-4')
        .text(komunikat);

    $('#listaOperacji').append($('<tr>').append(komorka));
    }
}




    //saldo
    function obliczPodsumowanie() {
    let przychody = 0;
    let wydatki = 0;

    for (let operacja of operacje) {
        if (!pasujeDoMiesiaca(operacja)) {
        continue;
        }
        let grosze = Math.round(operacja.kwota * 100);

        if (operacja.typ === 'przychod') {
            przychody += grosze;
        } else {
            wydatki += grosze;
        }
    }

    let saldo = przychody - wydatki;

    $('#sumaPrzychodow').text((przychody / 100).toFixed(2).replace('.', ',') + ' zł');
    $('#sumaWydatkow').text((wydatki / 100).toFixed(2).replace('.', ',') + ' zł');
    $('#saldo').text((saldo / 100).toFixed(2).replace('.', ',') + ' zł');

    $('#saldo').removeClass('text-success text-danger');

    if (saldo > 0) {
        $('#saldo').addClass('text-success');
    } else if (saldo < 0) {
        $('#saldo').addClass('text-danger');
    }
    wyswietlLimit(wydatki);
}




    //wyswietlanie wydatkow w procentach i podzielone na kategorie
    function wyswietlWydatkiKategorie() {
    let sumaWydatkow = 0;
    let sumyKategorii = {};

    for (let operacja of operacje) {
        if (!pasujeDoMiesiaca(operacja)) {
        continue;
        }
        if (operacja.typ === 'wydatek') {
            let grosze = Math.round(operacja.kwota * 100);
            let kategoria = operacja.kategoria;

            if (sumyKategorii[kategoria] === undefined) {
                sumyKategorii[kategoria] = 0;
            }

            sumyKategorii[kategoria] += grosze;
            sumaWydatkow += grosze;
        }
    }

    $('#wydatkiKategorie').empty();

    if (sumaWydatkow === 0) {
        $('#wydatkiKategorie').append($('<p>').text('Brak wydatków.'));
        return;
    }

    $('#kategoria option').each(function() {
        let grosze = sumyKategorii[$(this).val()];

        if (grosze === undefined) {
            return;
        }

        let procent = grosze / sumaWydatkow * 100;
        let kwota = (grosze / 100).toFixed(2).replace('.', ',') + ' zł';
        let procentTekst = procent.toFixed(1).replace('.', ',') + '%';

        let opis = $('<div>').text($(this).text() + ' — ' + kwota + ' (' + procentTekst + ')');
        let pasek = $('<div>').addClass('progress-bar').css('width', procent + '%');
        let etykieta = $('<span>').addClass('procent-paska').text(procentTekst);

        let tloPaska = $('<div>')
            .addClass('progress mb-3 pasek-z-procentem')
            .attr('aria-hidden', 'true')
            .append(pasek, etykieta);

        $('#wydatkiKategorie').append(opis, tloPaska);
    });
}
    //dodawanie operacji, walidacja formularza (obsluga formularza ogolnie)
    $('#formularz').on('submit', function(event) {
        event.preventDefault();

        let opis = $('#opis').val().trim();
        let kwotaTekst = $('#kwota').val().trim().replace(',', '.');
        let kwota = Number(kwotaTekst);
        let poprawneDane = true;

        $('#opis, #kwota').removeClass('is-invalid');

        if (opis === '') {
            $('#opis').addClass('is-invalid');
            poprawneDane = false;
        }

        let poprawnyFormat = /^\d+(\.\d{1,2})?$/.test(kwotaTekst);

        if (!poprawnyFormat || !Number.isFinite(kwota) || kwota <= 0) {
            $('#kwota').addClass('is-invalid');
            poprawneDane = false;
        }

        if (!poprawneDane) {
            return;
        }

        let typ = $('#typ').val();
        let kategoria = $('#kategoria').val();
        let data = $('#dataOperacji').val();

        if (edytowanaOperacja === null) {
            operacje.push({
                id: nastepneId,
                opis: opis,
                kwota: kwota,
                typ: typ,
                kategoria: kategoria,
                data: data
            });

            nastepneId++;
        } else {
            edytowanaOperacja.opis = opis;
            edytowanaOperacja.kwota = kwota;
            edytowanaOperacja.typ = typ;
            edytowanaOperacja.kategoria = kategoria;
            edytowanaOperacja.data = data;
        }
        zapiszOperacje();
        zakonczEdycje();
        wyswietlOperacje();
        obliczPodsumowanie();
        wyswietlWydatkiKategorie();
        
    });


    //usuwanie operacji
        $('#listaOperacji').on('click', '.usun', function() {
        let id = Number($(this).attr('data-id'));

        for (let i = 0; i < operacje.length; i++) {
            if (operacje[i].id === id) {
                if (operacje[i] === edytowanaOperacja) {
                    zakonczEdycje();
                }
                operacje.splice(i, 1);
                zapiszOperacje();
                wyswietlOperacje();
                obliczPodsumowanie();
                wyswietlWydatkiKategorie();
                break;
            }
        }
    });


    //edycja operacji
        $('#listaOperacji').on('click', '.edytuj', function() {
        let id = Number($(this).attr('data-id'));

        for (let operacja of operacje) {
            if (operacja.id === id) {
                edytowanaOperacja = operacja;

                $('#opis').val(operacja.opis);
                $('#kwota').val(operacja.kwota.toFixed(2).replace('.', ','));
                $('#typ').val(operacja.typ);
                $('#kategoria').val(operacja.kategoria);
                $('#dataOperacji').val(operacja.data || dzisiejszaData());

                $('#opis, #kwota').removeClass('is-invalid');
                $('#zapiszOperacje').text('Zapisz zmiany');
                $('#anulujEdycje').removeClass('d-none');
                $('#opis').trigger('focus');

                break;
            }
        }
    });


    //anulowanie edycji
    $('#anulujEdycje').on('click', zakonczEdycje);
    $('#dataOperacji').val(dzisiejszaData());
    wczytajOperacje();
    wyswietlOperacje();
    obliczPodsumowanie();
    wyswietlWydatkiKategorie();

    //tryb jasny/ciemny

        function ustawMotyw(motyw) {
        $('html').attr('data-bs-theme', motyw);

        if (motyw === 'dark') {
            $('#zmienMotyw').text('☀️ Tryb jasny');
        } else {
            $('#zmienMotyw').text('🌙 Tryb ciemny');
        }
    }

    let zapisanyMotyw = localStorage.getItem('motywStrony');

    if (zapisanyMotyw === 'light') {
        ustawMotyw('light');
    } else {
        ustawMotyw('dark');
    }

    $('#zmienMotyw').on('click', function() {
        let nowyMotyw = 'dark';

        if ($('html').attr('data-bs-theme') === 'dark') {
            nowyMotyw = 'light';
        }

        ustawMotyw(nowyMotyw);
        localStorage.setItem('motywStrony', nowyMotyw);
    });
});

