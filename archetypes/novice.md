---
title: "{{ replace .File.ContentBaseName "-" " " | strings.FirstUpper }}"
date: {{ .Date }}
categories: ["Nekategorizirano"]
authors: ["ak_menges"]
# Naslovna slika novice (naloži jo v static/slike/ in vpiši pot, npr. "/slike/trening.jpg")
image: ""
image_alt: ""
---

Besedilo novice (Markdown).
