#!/usr/bin/env python3
"""Stellt den Lehrer im Clip VID-20261224-WA0008.mp4 frei (478 × 850, 30 Hz).

Aufruf: python3 werkzeuge/begruessung.py VIDEO [--nur-ton]
Braucht FFmpeg mit libx264, OpenCV und NumPy. Das Original wird nur gelesen.
Den Hall des Raums nimmt enthallen.py aus der Aufnahme. Mit --nur-ton bleibt
das fertige Bild, wie es ist, und nur die Tonspur wird ausgetauscht.
"""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import wave

import cv2 as cv
import numpy as np

import enthallen

ZIEL = Path(__file__).resolve().parents[1] / 'assets/video/begruessung.mp4'
# Die Füße stehen still. Umrisse im ersten Bild, da sich das helle Grau der
# Schuhe kaum vom Holzboden abhebt. Die Kamera bewegt sich um wenige Pixel.
SCHUHE = [
    [(166, 714), (193, 714), (196, 723), (197, 734), (196, 739), (193, 742),
     (181, 748), (177, 752), (175, 761), (172, 765), (166, 768), (158, 770),
     (148, 770), (142, 768), (141, 764), (141, 750), (144, 744), (157, 732),
     (162, 724)],
    [(251, 711), (277, 711), (279, 721), (279, 729), (281, 738), (281, 748),
     (278, 756), (273, 762), (260, 763), (249, 761), (246, 758), (246, 751),
     (250, 740), (251, 729)]
]


def stabilisiere(bild, bezug):
    grau = cv.cvtColor(bild, cv.COLOR_RGB2GRAY)
    punkte = np.float32([[157, 757], [165, 735], [179, 743], [258, 754], [269, 738], [262, 727]])
    neu, _, _ = cv.calcOpticalFlowPyrLK(bezug, grau, punkte, None, winSize=(27, 27), maxLevel=1)
    dx, dy = np.median(neu - punkte, axis=0)
    return cv.warpAffine(bild, np.float32([[1, 0, -dx], [0, 1, -dy]]), (478, 850), flags=cv.INTER_CUBIC)


def freistellen(bild):
    # Die dunkle Kleidung und die Haut von der hellen Wand trennen.
    # Die Schatten auf der Wand sind teilweise so dunkel wie die Hände,
    # haben aber einen deutlich geringeren Rotanteil.
    r, g, _ = cv.split(bild.astype(np.float32))
    y = np.arange(len(g))[:, None]
    wert = g - np.maximum(0, r - g - 20) * 2.4 * (y < 540)
    grenze = np.interp(y, [253, 272, 310, 435, 495, 535, 650, 678],
                          [149, 103, 111, 95, 101, 80, 80, 47])
    innen = ((wert < grenze) & (y < 721)).astype(np.uint8)
    # Am Übergang vom Ärmel zur Hand können helle Hautstellen fehlen.
    schluss = cv.morphologyEx(innen, cv.MORPH_CLOSE, np.ones((9, 5), np.uint8))
    innen |= schluss & (y > 460) & (y < 505) & (r - g > 12)
    # Die schmale dunkle Fuge an der Fußleiste entfernen.
    innen[660:] = cv.morphologyEx(innen[660:], cv.MORPH_OPEN, np.ones((5, 1), np.uint8))
    cv.fillPoly(innen, [np.int32(p) for p in SCHUHE], 1)
    _, marken = cv.connectedComponents(innen)
    innen = (marken == marken[400, 230]).astype(np.uint8)
    _, loecher, stats, _ = cv.connectedComponentsWithStats(1 - innen)
    innen[stats[loecher, cv.CC_STAT_AREA] < 10] = 1

    # Weiche Kante aus dem lokalen Kontrast. Die Haarspitzen behalten
    # den zu ihrer Helligkeit passenden Anteil am Hintergrund.
    weich = cv.GaussianBlur(innen.astype(np.float32), (5, 5), .7)
    kern = np.ones((5, 5), np.uint8)
    hell = cv.dilate(g, kern)
    dunkel = cv.erode(g, kern)
    anteil = np.clip((hell - g) / np.maximum(30, hell - dunkel), 0, 1)
    alpha = np.where((weich > .015) & (weich < .985) & (y < 711),
                     .35 * weich + .65 * anteil, weich)
    alpha = np.clip((alpha - .03) / .94, 0, 1)
    # Hellen Saum der Wand aus den Randpixeln entfernen.
    farbe = bild.astype(np.float32)
    rand = cv.erode(farbe, kern)
    farbe += (rand - farbe) * (1 - alpha[:, :, None]) * .72
    farbe[cv.dilate(innen, kern) == 0] = 0
    return np.clip(farbe, 0, 255).astype(np.uint8), np.rint(255 * alpha).astype(np.uint8)


def tonspur(video, ordner):
    # Der Originalton kommt gegenüber den Lippenbewegungen etwa 11 Bilder zu spät
    # (die Spur selbst beginnt 0,017 s nach dem Bild). Nur Stille am Anfang
    # abschneiden und am Ende wieder auffüllen.
    fs = enthallen.FS
    roh = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-ac', '1', '-ar', str(fs), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    x = enthallen.enthalle(np.frombuffer(roh, np.float32))[int(.35 * fs):]
    n = np.arange(len(x)) / fs
    x *= np.clip(n / .4, 0, 1) * np.clip((3.887 - n) / .2, 0, 1)
    x *= .82 / abs(x).max()
    datei = Path(ordner) / 'ton.wav'
    with wave.open(str(datei), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(fs)
        w.writeframes((x * 32767).astype('<i2').tobytes())
    return str(datei)


KLANG = ['-af', 'apad', '-c:a', 'aac', '-b:a', '128k', '-ac', '1', '-t', '4.6', '-movflags', '+faststart', '-y']


def tausche_ton(video):
    with tempfile.TemporaryDirectory() as ordner:
        neu = Path(ordner) / 'neu.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', str(ZIEL), '-i', tonspur(video, ordner),
                        '-map', '0:v', '-map', '1:a', '-c:v', 'copy', *KLANG, str(neu)], check=True)
        shutil.copyfile(neu, ZIEL)


def erzeuge(video):
    ZIEL.parent.mkdir(exist_ok=True)
    # Farbe und Deckkraft im selben Bild, damit sie auch bei ausgelassenen
    # Bildern synchron bleiben.
    ffmpeg = ['ffmpeg', '-v', 'error', '-nostdin']
    roh = ['-f', 'rawvideo', '-pix_fmt', 'rgb24']
    lies = ffmpeg + ['-i', video, '-t', '4.6', '-vf', 'scale=in_color_matrix=bt709'] + roh + ['-']
    ordner = tempfile.TemporaryDirectory()
    schreibe = ffmpeg + roh + [
        '-s', '640x592', '-r', '30', '-i', '-', '-i', tonspur(video, ordner.name), '-map', '0:v', '-map', '1:a',
        '-vf', 'scale=out_color_matrix=bt709', '-colorspace', 'bt709', '-pix_fmt', 'yuv420p',
        '-c:v', 'libx264', '-crf', '15', '-preset', 'slow', *KLANG, str(ZIEL)]
    with subprocess.Popen(lies, stdout=subprocess.PIPE) as quelle, \
            subprocess.Popen(schreibe, stdin=subprocess.PIPE) as ziel:
        bezug = None
        while daten := quelle.stdout.read(478 * 850 * 3):
            bild = np.frombuffer(daten, np.uint8).reshape(850, 478, 3)
            if bezug is None:
                bezug = cv.cvtColor(bild, cv.COLOR_RGB2GRAY)
            farbe, alpha = freistellen(stabilisiere(bild, bezug))
            maske = cv.cvtColor(alpha[192:784, 74:394], cv.COLOR_GRAY2RGB)
            ziel.stdin.write(np.hstack((farbe[192:784, 74:394], maske)).tobytes())
    if quelle.returncode or ziel.returncode:
        raise SystemExit('FFmpeg konnte die Begrüßung nicht erzeugen.')


if __name__ == '__main__':
    (tausche_ton if '--nur-ton' in sys.argv else erzeuge)(sys.argv[1])
