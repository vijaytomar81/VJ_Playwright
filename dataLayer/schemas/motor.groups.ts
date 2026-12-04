import type { FieldMapping } from '../types/dataLayer.types';

export const motorGroups: FieldMapping = {

        // ==========================================
        // Test Case Metadata
        // ==========================================

        meta: {
            description: 'Meta.Description',
            testCaseType: 'Meta.TestCaseType',
            expectedOutcome: 'Meta.ExpectedOutcome',
            expectedMessage: 'Meta.ExpectedMessage',
            channel: 'Meta.Channel',
            executionFlag: 'Meta.ExecutionFlag',
            executionCount: 'Meta.ExecutionCount',
        },

        // ==========================================
        // Account Information
        // ==========================================

        accountInformation: {
            accountEmail: 'AccountInformation.AccountEmail',
            accountId: 'AccountInformation.AccountId',
            password: 'AccountInformation.Password',
            gmailPassword: 'AccountInformation.GmailPassword',
            todaysDate: 'AccountInformation.TodaysDate',
            formattedDate: 'AccountInformation.FormattedDate',
            formattedAccountId: 'AccountInformation.FormattedAccountId',
        },

        // ==========================================
        // Car Details
        // ==========================================

        carDetails: {

            vehicle: {
                registrationKnown: 'CarDetails.Vehicle.RegistrationKnown',
                registrationNumber: 'CarDetails.Vehicle.RegistrationNumber',
                make: 'CarDetails.Vehicle.Make',
                model: 'CarDetails.Vehicle.Model',
                fuelType: 'CarDetails.Vehicle.FuelType',
                yearOfManufacture: 'CarDetails.Vehicle.YearOfManufacture',
                doors: 'CarDetails.Vehicle.Doors',
                transmission: 'CarDetails.Vehicle.Transmission',
                engineSize: 'CarDetails.Vehicle.EngineSize',
                trim: 'CarDetails.Vehicle.Trim',
                bodyType: 'CarDetails.Vehicle.BodyType',
                service: 'CarDetails.Vehicle.Service',
                vehicleType: 'CarDetails.Vehicle.VehicleType',
                selectedCar: 'CarDetails.Vehicle.SelectedCar',
                registerNumber: 'CarDetails.Vehicle.RegisterNumber',
                marketValue: 'CarDetails.Vehicle.MarketValue',
                imported: 'CarDetails.Vehicle.Imported',
                driveSide: 'CarDetails.Vehicle.DriveSide',
                seatCount: 'CarDetails.Vehicle.SeatCount',
                alarmOrImmobiliser: 'CarDetails.Vehicle.AlarmOrImmobiliser',
                tracker: 'CarDetails.Vehicle.Tracker',
                dashcamFitted: 'CarDetails.Vehicle.DashcamFitted',
                hasModifications: 'CarDetails.Vehicle.HasModifications',
                modificationFlag: 'CarDetails.Vehicle.ModificationFlag',
            },

            ownership: {
                purchaseDate: 'CarDetails.Ownership.PurchaseDate',
                hasBoughtCar: 'CarDetails.Ownership.HasBoughtCar',
                legalOwner: 'CarDetails.Ownership.LegalOwner',
                registeredKeeper: 'CarDetails.Ownership.RegisteredKeeper',
                policyHolderIsLegalOwner: 'CarDetails.Ownership.PolicyHolderIsLegalOwner',
                policyHolderIsRegisteredKeeper: 'CarDetails.Ownership.PolicyHolderIsRegisteredKeeper',
                policyHolderIsOwnerAndRegisteredKeeper: 'CarDetails.Ownership.PolicyHolderIsOwnerAndRegisteredKeeper',
            },

            usage: {
                mainDriver: 'CarDetails.Usage.MainDriver',
                usageType: 'CarDetails.Usage.UsageType',
                usageReason: 'CarDetails.Usage.UsageReason',
                businessUser: 'CarDetails.Usage.BusinessUser',
                annualMileage: 'CarDetails.Usage.AnnualMileage',
                annualBusinessMileage: 'CarDetails.Usage.AnnualBusinessMileage',
                peakTimeDriving: 'CarDetails.Usage.PeakTimeDriving',
                peakTimeDrivingFrequency: 'CarDetails.Usage.PeakTimeDrivingFrequency',
                storedAtHomeAddress: 'CarDetails.Usage.StoredAtHomeAddress',
                storedAtSameLocation: 'CarDetails.Usage.StoredAtSameLocation',
                daytimeParkingLocation: 'CarDetails.Usage.DaytimeParkingLocation',
                overnightParkingLocation: 'CarDetails.Usage.OvernightParkingLocation',
                parkingPlace: 'CarDetails.Usage.ParkingPlace',
                overnightAddressDoorNo: 'CarDetails.Usage.OvernightAddressDoorNo',
                overnightAddressPostcode: 'CarDetails.Usage.OvernightAddressPostcode',
                carsAtHome: 'CarDetails.Usage.CarsAtHome',
                driveOtherCars: 'CarDetails.Usage.DriveOtherCars',
                otherCarsDriven: 'CarDetails.Usage.OtherCarsDriven',
            },
        },

        // ==========================================
        // Policy Holder
        // ==========================================

        policyHolder: {

            identity: {
                title: 'PolicyHolder.Identity.Title',
                firstName: 'PolicyHolder.Identity.FirstName',
                lastName: 'PolicyHolder.Identity.LastName',
                fullName: 'PolicyHolder.Identity.FullName',
                dateOfBirth: 'PolicyHolder.Identity.DateOfBirth',
                dateOfBirthDerivation: 'PolicyHolder.Identity.DateOfBirthDerivation',
                gender: 'PolicyHolder.Identity.Gender',
                relationshipStatus: 'PolicyHolder.Identity.RelationshipStatus',
            },

            address: {
                houseNumber: 'PolicyHolder.Address.HouseNumber',
                postcode: 'PolicyHolder.Address.Postcode',
                addressLine: 'PolicyHolder.Address.AddressLine',
                livesInUKYears: 'PolicyHolder.Address.LivesInUKYears',
                ukResidentSince: 'PolicyHolder.Address.UKResidentSince',
                ukResidentForMoreThan3Years: 'PolicyHolder.Address.UKResidentForMoreThan3Years',
            },

            personalDetails: {
                maritalStatus: 'PolicyHolder.PersonalDetails.MaritalStatus',
                homeOwnership: 'PolicyHolder.PersonalDetails.HomeOwnership',
                childrenUnder16: 'PolicyHolder.PersonalDetails.ChildrenUnder16',
                employmentStatus: 'PolicyHolder.PersonalDetails.EmploymentStatus',
                occupation: 'PolicyHolder.PersonalDetails.Occupation',
                industry: 'PolicyHolder.PersonalDetails.Industry',
                hasSecondaryOccupation: 'PolicyHolder.PersonalDetails.HasSecondaryOccupation',
                otherJob: 'PolicyHolder.PersonalDetails.OtherJob',
                otherJobIndustry: 'PolicyHolder.PersonalDetails.OtherJobIndustry',
                studentType: 'PolicyHolder.PersonalDetails.StudentType',
                bestDescription: 'PolicyHolder.PersonalDetails.BestDescription',
                phone: 'PolicyHolder.PersonalDetails.Phone',
                lvMemberAnswer: 'PolicyHolder.PersonalDetails.LVMemberAnswer',
            },

            licenceDetails: {
                enterDriverDetailsManually: 'PolicyHolder.LicenceDetails.EnterDriverDetailsManually',
                haveDrivingLicenceHandy: 'PolicyHolder.LicenceDetails.HaveDrivingLicenceHandy',
                licenceNumber: 'PolicyHolder.LicenceDetails.LicenceNumber',
                licencePart1: 'PolicyHolder.LicenceDetails.LicencePart1',
                licencePart2: 'PolicyHolder.LicenceDetails.LicencePart2',
                licencePart3: 'PolicyHolder.LicenceDetails.LicencePart3',
                licencePart4: 'PolicyHolder.LicenceDetails.LicencePart4',
                licenceType: 'PolicyHolder.LicenceDetails.LicenceType',
                licenceIssuedLocation: 'PolicyHolder.LicenceDetails.LicenceIssuedLocation',
                licenceManualOrAutomatic: 'PolicyHolder.LicenceDetails.LicenceManualOrAutomatic',
                licenceHeldYears: 'PolicyHolder.LicenceDetails.LicenceHeldYears',
                yearsSinceTestPassed: 'PolicyHolder.LicenceDetails.YearsSinceTestPassed',
                licenceRestrictionDuration: 'PolicyHolder.LicenceDetails.LicenceRestrictionDuration',
                licenceDate: 'PolicyHolder.LicenceDetails.LicenceDate',
            },

            drivingHistory: {
                additionalDrivingQualifications: 'PolicyHolder.DrivingHistory.AdditionalDrivingQualifications',
                qualificationType: 'PolicyHolder.DrivingHistory.QualificationType',
                qualificationDate: 'PolicyHolder.DrivingHistory.QualificationDate',
                iamCertificate: 'PolicyHolder.DrivingHistory.IAMCertificate',
                passPlusCertificate: 'PolicyHolder.DrivingHistory.PassPlusCertificate',
                medicalConditionFlag: 'PolicyHolder.DrivingHistory.MedicalConditionFlag',
                medicalConditionDetails: 'PolicyHolder.DrivingHistory.MedicalConditionDetails',
                dvlaAwareOfMedicalCondition: 'PolicyHolder.DrivingHistory.DVLAAwareOfMedicalCondition',
                heldCarInsuranceInLast2Years: 'PolicyHolder.DrivingHistory.HeldCarInsuranceInLast2Years',
                drivenCarNotInsured: 'PolicyHolder.DrivingHistory.DrivenCarNotInsured',
                insuranceDeclinedCancelled: 'PolicyHolder.DrivingHistory.InsuranceDeclinedCancelled',
                unspentNonDrivingConvictions: 'PolicyHolder.DrivingHistory.UnspentNonDrivingConvictions',
                useAnotherVehicle: 'PolicyHolder.DrivingHistory.UseAnotherVehicle',
                otherVehicleUsage: 'PolicyHolder.DrivingHistory.OtherVehicleUsage',
                namedDriverExperience: 'PolicyHolder.DrivingHistory.NamedDriverExperience',
                namedDriverExperienceYears: 'PolicyHolder.DrivingHistory.NamedDriverExperienceYears',
            },

            ncdDetails: {
                ncdYears: 'PolicyHolder.NCDDetails.NCDYears',
                howWasNCDEarned: 'PolicyHolder.NCDDetails.HowWasNCDEarned',
                protectNCD: 'PolicyHolder.NCDDetails.ProtectNCD',
                ncdProtected: 'PolicyHolder.NCDDetails.NCDProtected',
            },

            claimsControl: {
                enabled: 'PolicyHolder.ClaimsFlag',
                count: 'PolicyHolder.TotalClaims',
            },

            convictionsControl: {
                enabled: 'PolicyHolder.ConvictionsFlag',
                count: 'PolicyHolder.TotalConvictions',
                nonMotoringFlag: 'PolicyHolder.NonMotoringConvictionsFlag',
            },
        },

        // ==========================================
        // Additional Driver Count
        // ==========================================

        additionalDriversCount:
            'AdditionalDrivers.TotalAdditionalDrivers',

        // ==========================================
        // Cover Details
        // ==========================================

        coverDetails: {
            coverStartDay: 'CoverDetails.CoverStartDay',
            coverStartFullDate: 'CoverDetails.CoverStartFullDate',
            iqlDays: 'CoverDetails.IQLDays',
            coverType: 'CoverDetails.CoverType',
            voluntaryExcess: 'CoverDetails.VoluntaryExcess',
            breakdownOption: 'CoverDetails.BreakdownOption',
            renewalReminder: 'CoverDetails.RenewalReminder',
            protectedNoClaimsDiscount: 'CoverDetails.ProtectedNoClaimsDiscount',
            guaranteedHireCar: 'CoverDetails.GuaranteedHireCar',
            motorLegalExpenses: 'CoverDetails.MotorLegalExpenses',
            personalInjuryCover: 'CoverDetails.PersonalInjuryCover',
            courtesyCarCover: 'CoverDetails.CourtesyCarCover',
            product: 'CoverDetails.Product',
            declineMessage: 'CoverDetails.DeclineMessage',
            athenaUWRuleId: 'CoverDetails.AthenaUWRuleId',
            athenaUWMessage: 'CoverDetails.AthenaUWMessage',
            proceedToBuy: 'CoverDetails.ProceedToBuy',
        },

        // ==========================================
        // Direct Debit Details
        // ==========================================

        directDebitDetails: {
            bankCheckService: 'DirectDebitDetails.BankCheckService',
            accountHolderName: 'DirectDebitDetails.AccountHolderName',
            accountNumber: 'DirectDebitDetails.AccountNumber',
            sortCode: 'DirectDebitDetails.SortCode',
            paymentDay: 'DirectDebitDetails.PaymentDay',
        },

        // ==========================================
        // Payment Details
        // ==========================================

        paymentDetails: {
            paymentGatewayService: 'PaymentDetails.PaymentGatewayService',
            paymentMode: 'PaymentDetails.PaymentMode',
            lowRange: 'PaymentDetails.LowRange',
            highRange: 'PaymentDetails.HighRange',
            paymentDate: 'PaymentDetails.PaymentDate',
            cardName: 'PaymentDetails.CardName',
            cardNumber: 'PaymentDetails.CardNumber',
            expiryMonth: 'PaymentDetails.ExpiryMonth',
            expiryYear: 'PaymentDetails.ExpiryYear',
            securityCode: 'PaymentDetails.SecurityCode',
            monthlyCardCase: 'PaymentDetails.MonthlyCardCase',
            convertToMonthlyCard: 'PaymentDetails.ConvertToMonthlyCard',
        },
    };
