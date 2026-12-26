"""Nimmt einer Sprachaufnahme den Raumhall und den blechernen Beiklang.

Drei Schritte, alle nur mit NumPy:
1. Lineare Vorhersage (WPE): Was sich in jedem Frequenzband aus den vergangenen
   0,03 bis 0,2 s vorhersagen lässt, ist Nachhall und wird abgezogen. Die Sprache
   selbst bleibt dabei unverzerrt.
2. Restlicher Nachhall und Rauschen: Aus der Nachhallzeit folgt, wie laut der Raum
   nach jeder Silbe noch klingt. Dieser Anteil wird abgesenkt, aber nie ganz
   entfernt. Sonst beginnt die Stimme zu gluckern.
3. Klangfarbe: weniger Dröhnen um 500 Hz, etwas mehr Verständlichkeit.
"""
import numpy as np

FS = 48000
FENSTER, SCHRITT = 1536, 384        # 32 ms, alle 8 ms
NACHHALL = 0.9                      # s, aus dem Abklingen nach den beiden Sätzen


def stft(x):
    x = np.pad(x, (FENSTER, 2 * FENSTER))
    w = np.sin(np.pi * (np.arange(FENSTER) + .5) / FENSTER)
    n = (len(x) - FENSTER) // SCHRITT
    return np.stack([np.fft.rfft(w * x[i * SCHRITT:][:FENSTER]) for i in range(n)], 1)


def istft(X, laenge):
    w = np.sin(np.pi * (np.arange(FENSTER) + .5) / FENSTER)
    y, summe = np.zeros((2, X.shape[1] * SCHRITT + FENSTER))
    for i in range(X.shape[1]):
        y[i * SCHRITT:][:FENSTER] += w * np.fft.irfft(X[:, i], FENSTER)
        summe[i * SCHRITT:][:FENSTER] += w * w
    return (y / np.maximum(summe, 1e-3))[FENSTER:FENSTER + laenge]


def vorhersage(X, verzug=3, runden=3):
    f = np.fft.rfftfreq(FENSTER, 1 / FS)
    Y = X.copy()
    for k in range(len(f)):
        glieder = 22 if f[k] < 900 else 16 if f[k] < 3000 else 10
        x = X[k]
        V = np.stack([np.r_[np.zeros(d, complex), x[:-d]] for d in range(verzug, verzug + glieder)])
        for _ in range(runden):
            leistung = np.convolve(abs(Y[k]) ** 2, np.ones(3) / 3, 'same')
            g = 1 / np.maximum(leistung, 1e-4 * leistung.max() + 1e-14)
            R = (V * g) @ V.conj().T
            R += np.eye(glieder) * 2e-3 * np.trace(R).real / glieder
            Y[k] = x - np.linalg.solve(R, (V * g) @ x.conj()).conj() @ V
    return Y


def glaette(P, zeit, breite):
    P = P.copy()
    for i in range(1, P.shape[1]):
        P[:, i] = zeit * P[:, i - 1] + (1 - zeit) * P[:, i]
    kern = np.hanning(breite + 2)[1:-1]
    return np.apply_along_axis(lambda s: np.convolve(np.pad(s, breite // 2, 'edge'), kern / kern.sum(), 'valid'), 0, P)


def daempfe(X, tiefste=-15.0, stark=1.25):
    P = glaette(abs(X) ** 2, .35, 5)
    v = 6                                                   # 48 ms nach dem Direktschall
    abkling = 10 ** (-6 * v * SCHRITT / FS / NACHHALL)
    langsam = glaette(abs(X) ** 2, .8, 5)
    nachhall = abkling * np.pad(langsam, ((0, 0), (v, 0)))[:, :-v]
    rauschen = np.quantile(P, .12, axis=1, keepdims=True) * 2
    boden = 10 ** (tiefste / 20)
    G = np.sqrt(np.maximum(1 - (stark * nachhall + rauschen) / np.maximum(P, 1e-14), boden ** 2))
    # Einsätze sofort durchlassen, danach weich schließen
    for i in range(1, G.shape[1]):
        G[:, i] = np.maximum(G[:, i], .72 * G[:, i - 1])
    kern = np.hanning(9)[1:-1]
    G = np.apply_along_axis(lambda s: np.convolve(np.pad(s, 3, 'edge'), kern / kern.sum(), 'valid'), 0, G)
    return X * G


def klangfarbe(X):
    f = np.maximum(np.fft.rfftfreq(FENSTER, 1 / FS), 1)
    glocke = lambda mitte, oktaven, dB: dB * np.exp(-.5 * (np.log2(f / mitte) / oktaven) ** 2)
    dB = glocke(520, .5, -3.5) + glocke(3000, .8, 2.5) + glocke(220, .6, 1.0)
    dB += -24 * np.clip(np.log2(75 / f), 0, 3) - 6 * np.clip(np.log2(f / 9000), 0, 2)
    return X * 10 ** (dB / 20)[:, None]


def enthalle(x):
    X = vorhersage(stft(np.asarray(x, float)))
    return istft(klangfarbe(daempfe(X)), len(x))
