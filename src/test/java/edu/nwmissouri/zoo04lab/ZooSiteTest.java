package edu.nwmissouri.zoo04lab;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.PrintStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.junit.jupiter.api.parallel.Isolated;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.util.HtmlUtils;

import static java.nio.charset.StandardCharsets.UTF_8;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Render the real MVC views, checking each selection before writing the preview. */
@SpringBootTest(classes = AppWeb.class)
@AutoConfigureMockMvc
@Isolated
class ZooSiteTest {
    private static final String BASE = "/Zoo04Lab/";
    private static final List<String> INFO = List.of("about", "games", "persons", "rides", "vehicles");
    private static final Pattern LINK = Pattern.compile("href=\"(/[^\"]*)\"");

    @Autowired
    private MockMvc mvc;

    @Test
    @Timeout(90)
    void generateSite() throws Exception {
        var menu = UtilityBuildSwitch.getAllAnimalMap();
        assertEquals(60, menu.size());
        var pages = new LinkedHashMap<String, String>();
        pages.put(BASE, render("/", null));
        for (String page : INFO) {
            pages.put(BASE + page + "/", render("/" + page, null));
        }

        InputStream keyboard = System.in;
        PrintStream console = System.out;
        try {
            System.setIn(new InputStream() {
                public int read() {
                    throw new AssertionError("Unexpected keyboard input");
                }
            });
            for (int id = 1; id <= menu.size(); id++) {
                String name = menu.get(id);
                String label = id + " " + name;
                System.err.println("Checking Zoo selection " + label);
                try {
                    String expected = executeGroup(name);
                    assertFalse(expected.isBlank());
                    String html = render("/?id=" + id, expected);
                    assertSame(console, System.out);
                    assertTrue(html.contains(">" + label + "<"));
                    pages.put(BASE + "animals/" + id + "/", html);
                } catch (Exception | AssertionError failure) {
                    throw new AssertionError("Zoo selection failed: " + label, failure);
                }
            }
        } finally {
            System.setIn(keyboard);
            System.setOut(console);
        }
        writeSite(pages, menu);
    }

    // Run the named implementation independently of the controller's numeric switch.
    private String executeGroup(String name) throws Exception {
        Class<?> group = Class.forName(App.class.getPackageName() + "." + name + "Group");
        var buffer = new ByteArrayOutputStream();
        PrintStream console = System.out;
        try (var output = new PrintStream(buffer, false, UTF_8)) {
            System.setOut(output);
            group.getMethod("create").invoke(null);
            group.getMethod("run").invoke(null);
        } finally {
            System.setOut(console);
        }
        return buffer.toString(UTF_8);
    }

    private String render(String route, String expected) throws Exception {
        var result = mvc.perform(get(route)).andExpect(status().isOk()).andReturn();
        String html = result.getResponse().getContentAsString(UTF_8);
        if (expected != null) {
            assertEquals(expected, result.getModelAndView().getModel().get("customAnimalGroup"));
            var demo = Pattern.compile("class=\"animal-demo\"[^>]*>([^<]*)<").matcher(html);
            assertTrue(demo.find(), "Missing demonstration");
            assertEquals(expected, HtmlUtils.htmlUnescape(demo.group(1)));
            assertTrue(html.contains("aria-current=\"page\""));
        }
        return LINK.matcher(html).replaceAll(match -> {
            String path = match.group(1);
            if (path.startsWith("/?id=")) {
                return "href=\"" + BASE + "animals/" + path.substring(5) + "/\"";
            }
            return "href=\"" + BASE + (path.equals("/") ? "" : path.substring(1) + "/") + "\"";
        });
    }

    private void writeSite(Map<String, String> pages, Map<Integer, String> menu) throws Exception {
        for (var page : pages.entrySet()) {
            String html = page.getValue();
            var links = LINK.matcher(html);
            while (links.find()) {
                assertTrue(pages.containsKey(links.group(1)), page.getKey() + " links to " + links.group(1));
            }
            assertTrue(html.contains("href=\"" + BASE + "\""), page.getKey());
            if (page.getKey().equals(BASE) || page.getKey().startsWith(BASE + "animals/")) {
                var choices = Pattern.compile("href=\"" + BASE + "animals/(\\d+)/\"[^>]*>\\s*([^<]+)<")
                        .matcher(html);
                for (var entry : menu.entrySet()) {
                    assertTrue(choices.find(), entry.getValue());
                    assertEquals(entry.getKey().toString(), choices.group(1));
                    assertEquals(entry.getKey() + "-" + entry.getValue(), choices.group(2).strip());
                }
                assertFalse(choices.find(), "Extra selection");
                INFO.forEach(path -> assertTrue(html.contains("href=\"" + BASE + path + "/\""), path));
            } else {
                assertTrue(html.contains("<article>") && html.contains("https://github.com/"));
                assertFalse(html.contains("To edit this file"));
            }
        }
        for (var page : pages.entrySet()) {
            Path folder = Path.of("target", "preview").resolve(page.getKey().substring(1));
            Files.createDirectories(folder);
            Files.writeString(folder.resolve("index.html"), page.getValue());
        }
    }
}
