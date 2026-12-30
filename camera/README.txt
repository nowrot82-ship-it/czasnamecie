LIVE TV / Kamera OS v0.2 — wersja testowa, niezależna od APK.

INSTALACJA
1. Rozpakuj ZIP. Wszystkie pliki z paczki wrzuć do istniejącego /camera/ na GitHub Pages w jednym commicie. Nie ruszaj pozostałych plików repozytorium.
2. Otwórz https://czasnamecie.pl/camera/ w Chrome na Androidzie. Jeśli widzisz v0.1, odśwież stronę, zamknij wszystkie jej karty i otwórz ponownie. Nie czyść danych witryny, jeśli potrzebujesz dawnych klipów.
3. Uruchom kamerę, zaakceptuj kamerę i mikrofon. Sprawdź rzeczywiste parametry na ekranie. Po kilku sekundach kliknij ręczne wykrycie auta i odczekaj PostRecord + czas zamknięcia klastra WebM.
4. Klip to jeden plik WEBM (VP8/VP9 + Opus, bez ponownego kodowania), nazwany ID kamery i czasem UTC. W sekcji Klipy lokalne dostępna jest kopia w IndexedDB i przycisk Pobierz plik. Włączone domyślnie automatyczne pobranie może wymagać zgody Chrome na wiele plików; sprawdź folder Pobrane. Wybór folderu działa tylko jeśli przeglądarka udostępnia showDirectoryPicker. PWA nie gwarantuje zapisu do Galerii bez zgody użytkownika ani trwałości IndexedDB.
5. PreRecord zaczyna się na klatce kluczowej i może więc trwać nieco dłużej; w trakcie rozgrzewania bufora może być krótszy. Finalizacja może nastąpić kilka sekund po PostRecord. Dla ochrony RAM długi ciąg detekcji jest dzielony po ok. 90 s lub 240 MiB bufora. To ograniczenie prototypu.
6. AI: przy pierwszym uruchomieniu online kliknij Załaduj AI. Po przygotowaniu zasobów sprawdź ponowne otwarcie offline; cache modelu nie jest gwarantowany. Lokalny zapis działa bez AI również bez internetu po załadowaniu aplikacji.

LIVE
Wpisz swój istniejący ID z VDO.Ninja albo link view/push; osobno pokój i hasło, jeśli są używane. Nie trzeba zmieniać Studio, jeśli jego odbiornik jest zgodny z SDK VDO.Ninja i ma te same parametry. Każda kamera musi mieć inne ID, a stara aplikacja nie może jednocześnie nadawać pod tym samym ID. Nie umieszczaj prywatnych haseł w kodzie repozytorium. Użyj silnego wspólnego hasła. START LIVE udostępnia istniejący obraz przez SDK VDO.Ninja, bez drugiego getUserMedia. W przypadku materiału 4K lub >30 fps tworzony jest podgląd o mniejszej rozdzielczości/FPS (canvas), aby nie zmieniać ustawień głównej kamery. Może zwiększyć obciążenie telefonu. Link odbiorczy jest widoczny w aplikacji.
Sprawdź rzeczywisty odbiór obrazu w Studio. SDK obsługuje WebRTC i próby odzyskania sesji, ale nie potwierdzono działania z konkretnym Studio. SDK jest pobierany online z CDN z oficjalnie dokumentowanego adresu @latest (wersja niezamrożona); nie jest konieczny do nagrywania lokalnego.
SDK: https://sdk.vdo.ninja/docs/api-reference.html

TESTY
Składanie WebM sprawdzone na wygenerowanym pliku VP8/Opus z ffmpeg, podawanym fragmentami; ffprobe rozpoznał jeden plik z obrazem i audio, ffmpeg zdekodował bez błędów. JS sprawdzono składniowo. Nie testowano jeszcze bezpośrednio na telefonie, na 4K, z kamerą w Chrome, z serwerem VDO.Ninja ani z Twoim Studio. Nie używać produkcyjnie przed testem. Brak watchdoga i Q3.
