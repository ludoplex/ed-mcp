/* json_helper.c - minimal JSON operations for ed-mcp */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define BUFSIZE 16384
static char buf[BUFSIZE];

static void menu_json(void) {
    printf("{\"menu\":["
           "{\"k\":\"g\",\"d\":\"git\"},"
           "{\"k\":\"h\",\"d\":\"gh\"},"
           "{\"k\":\"s\",\"d\":\"search\"},"
           "{\"k\":\"?\",\"d\":\"help\"}"
           "],\"fmt\":\"<script>:<seq>\"}\n");
}

static void wrap_cmd(const char *script, const char *seq) {
    printf("{\"script\":\"%s\",\"sequence\":\"", script);
    for (const char *p = seq; *p; p++) {
        if (*p == '"' || *p == '\\') putchar('\\');
        putchar(*p);
    }
    printf("\"}\n");
}

static int extract_key(const char *key) {
    size_t len = fread(buf, 1, BUFSIZE - 1, stdin);
    buf[len] = '\0';
    char needle[256];
    snprintf(needle, sizeof(needle), "\"%s\"", key);
    char *p = strstr(buf, needle);
    if (!p) return 1;
    p = strstr(p, ":");
    if (!p) return 1;
    p++;
    while (*p == ' ' || *p == '\t' || *p == '\n') p++;
    if (*p == '"') {
        char *start = ++p;
        char *end = start;
        while (*end && !(*end == '"' && *(end-1) != '\\')) end++;
        *end = '\0';
        printf("%s\n", start);
        return 0;
    }
    return 1;
}

int main(int argc, char *argv[]) {
    if (argc < 2) return 1;
    const char *op = argv[1];
    if (strcmp(op, "menu") == 0) { menu_json(); return 0; }
    if (strcmp(op, "wrap") == 0 && argc >= 4) { wrap_cmd(argv[2], argv[3]); return 0; }
    if (strcmp(op, "extract") == 0 && argc >= 3) { return extract_key(argv[2]); }
    return 1;
}
