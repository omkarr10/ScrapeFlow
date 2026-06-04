import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { JobFinderInputValues } from "../../types";

interface Props {
  values: JobFinderInputValues;
  onChange: (values: JobFinderInputValues) => void;
}

const JobFinderInputs = ({ values, onChange }: Props) => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="text-sm font-medium">Role / Keywords</Label>
        <Input
          value={values.role}
          onChange={(event) =>
            onChange({
              ...values,
              role: event.target.value,
            })
          }
          placeholder="e.g. Full Stack Developer, Marketing, Data Analyst"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium">Listing Type</Label>
          <Select
            value={values.listingType}
            onValueChange={(listingType: JobFinderInputValues["listingType"]) =>
              onChange({ ...values, listingType })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="JOBS">Jobs</SelectItem>
              <SelectItem value="INTERNSHIPS">Internships</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Location</Label>
          <Input
            value={values.location}
            onChange={(event) =>
              onChange({
                ...values,
                location: event.target.value,
              })
            }
            placeholder="e.g. Mumbai, Bangalore — leave blank for all India"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Work Mode</Label>
          <Select
            value={values.workMode}
            onValueChange={(workMode: JobFinderInputValues["workMode"]) =>
              onChange({ ...values, workMode })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ANY">Any</SelectItem>
              <SelectItem value="REMOTE">Remote / Work from Home</SelectItem>
              <SelectItem value="ONSITE">On-site</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Job Type</Label>
          <Select
            value={values.jobType}
            onValueChange={(jobType: JobFinderInputValues["jobType"]) =>
              onChange({ ...values, jobType })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ANY">Any</SelectItem>
              <SelectItem value="PART_TIME">Part-time</SelectItem>
              <SelectItem value="FULL_TIME">Full-time</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Experience</Label>
          <Select
            value={values.experience}
            onValueChange={(experience: JobFinderInputValues["experience"]) =>
              onChange({ ...values, experience })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ANY">Any</SelectItem>
              <SelectItem value="experience-fresher">Fresher</SelectItem>
              <SelectItem value="experience-1">1 Year</SelectItem>
              <SelectItem value="experience-2">2 Years</SelectItem>
              <SelectItem value="experience-3">3 Years</SelectItem>
              <SelectItem value="experience-4">4 Years</SelectItem>
              <SelectItem value="experience-5">5 Years</SelectItem>
              <SelectItem value="experience-5plus">5+ Years</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Min Salary (LPA)</Label>
          <Select
            value={values.minSalary}
            onValueChange={(minSalary: JobFinderInputValues["minSalary"]) =>
              onChange({ ...values, minSalary })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ANY">Any</SelectItem>
              <SelectItem value="salary-1">1 LPA</SelectItem>
              <SelectItem value="salary-2">2 LPA</SelectItem>
              <SelectItem value="salary-3">3 LPA</SelectItem>
              <SelectItem value="salary-4">4 LPA</SelectItem>
              <SelectItem value="salary-5">5 LPA</SelectItem>
              <SelectItem value="salary-6">6 LPA</SelectItem>
              <SelectItem value="salary-7">7 LPA</SelectItem>
              <SelectItem value="salary-8">8 LPA</SelectItem>
              <SelectItem value="salary-9">9 LPA</SelectItem>
              <SelectItem value="salary-10">10 LPA</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};

export default JobFinderInputs;
