package io.justina.server.helpers;

import com.cloudinary.Cloudinary;
import com.cloudinary.Uploader;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class CloudinaryHelperTest {

    private static final byte[] CONTENT = "uploaded".getBytes();
    private static final Map<String, Object> OPTIONS = Map.of("folder", "documents-images/");

    @TempDir
    private Path dir;

    private final Uploader uploader = mock(Uploader.class);
    private final CloudinaryHelper helper = new CloudinaryHelper();

    @BeforeEach
    void useFakeCloudinary() {
        Cloudinary cloudinary = mock(Cloudinary.class);
        when(cloudinary.uploader()).thenReturn(uploader);
        ReflectionTestUtils.setField(helper, "cloudinary", cloudinary);
    }

    @Test
    void upload_sendsTheContentAndReturnsTheResult() throws IOException {
        Map<String, String> result = Map.of("url", "http://images.test/1.png");
        when(uploader.upload(any(), any())).thenReturn(result);

        assertThat(helper.upload(fileNamed("photo.png"))).isEqualTo(result);

        verify(uploader).upload(eq(CONTENT), eq(OPTIONS));
    }

    @Test
    void upload_doesNotTouchLocalFiles_whateverTheFileName() throws IOException {
        Path existing = Files.writeString(dir.resolve("existing.txt"), "original");

        helper.upload(fileNamed(existing.toString()));

        assertThat(existing).hasContent("original");
    }

    @Test
    void upload_leavesNoFileBehind_whenCloudinaryFails() throws IOException {
        when(uploader.upload(any(), any())).thenThrow(new IOException("unavailable"));

        assertThatThrownBy(() -> helper.upload(fileNamed(dir.resolve("new.txt").toString())))
                .isInstanceOf(IOException.class);

        assertThat(dir).isEmptyDirectory();
    }

    private MockMultipartFile fileNamed(String name) {
        return new MockMultipartFile("image", name, "image/png", CONTENT);
    }
}
