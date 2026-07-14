import json
import re
import sys
from collections import Counter


def calculate_metrics(answer):
    words = re.findall(r"\b[\w']+\b", answer.lower())
    word_frequency = Counter(words)
    total_characters = sum(len(word) for word in words)
    average_word_length = total_characters / len(words) if words else 0

    return {
        "wordCount": len(words),
        "uniqueWordCount": len(word_frequency),
        "averageWordLength": round(average_word_length, 2),
        "wordFrequency": dict(word_frequency.most_common())
    }


def main():
    answer = sys.stdin.read()
    print(json.dumps(calculate_metrics(answer)))


if __name__ == "__main__":
    main()
