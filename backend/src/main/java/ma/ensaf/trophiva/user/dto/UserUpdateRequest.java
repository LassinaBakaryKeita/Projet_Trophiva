package ma.ensaf.trophiva.user.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class UserUpdateRequest {
    @NotBlank(message = "Le prénom est obligatoire")
    private String firstName;
    @NotBlank(message = "Le nom est obligatoire")
    private String lastName;
    private String phone;
    private String address;
    private String restaurantName;
}
