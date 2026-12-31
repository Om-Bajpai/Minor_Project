import java.util.Scanner;

public class RegisterRequest {

    private String fullName;
    private String email;
    private String password;
    private String phone;
    private String address;

    // Function to input user details
    public void inputData() {

        Scanner sc = new Scanner(System.in);

        System.out.print("Enter Full Name: ");
        fullName = sc.nextLine();

        System.out.print("Enter Email: ");
        email = sc.nextLine();

        System.out.print("Enter Password: ");
        password = sc.nextLine();

        System.out.print("Enter Phone Number: ");
        phone = sc.nextLine();

        System.out.print("Enter Address: ");
        address = sc.nextLine();
    }

    // Function to display user details
    public void displayData() {

        System.out.println("\n===== User Details =====");
        System.out.println("Full Name : " + fullName);
        System.out.println("Email     : " + email);
        System.out.println("Password  : " + password);
        System.out.println("Phone     : " + phone);
        System.out.println("Address   : " + address);
    }

    // Main Method
    public static void main(String[] args) {

        RegisterRequest user = new RegisterRequest();

        user.inputData();      // Function Calling
        user.displayData();    // Function Calling
    }
}